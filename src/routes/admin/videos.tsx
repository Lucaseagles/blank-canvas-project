import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit2, EyeOff, Eye, Trash2, Search, Play, Link as LinkIcon, Upload, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
import { toast } from "sonner";
import { getAdminVideos, getAdminVideoFormOptions, createVideoUploadUrl, discardVideoUpload, saveVideo, deleteVideo, setVideoStatus } from "@/lib/video.functions";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { RubiPartnerCreatorReviewQueue } from "@/components/partner/RubiPartnerCreatorReviewQueue";
import { RubiAdminAuditHistory } from "@/components/admin/RubiAdminAuditHistory";

export const Route = createFileRoute("/admin/videos")({
  component: AdminVideosPage,
});

function AdminVideosPage() {
 const location=useLocation();
 if(location.pathname==="/admin/videos/new") return <Outlet />;
 return <AdminVideosContent />;
}
function AdminVideosContent() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<any>(null);
  const [previewVideo, setPreviewVideo] = useState<any>(null);
  const [selectedProductRefs, setSelectedProductRefs] = useState<Array<{ source_kind: "marketplace_product"; product_id: string } | { source_kind: "hub_product"; hub_product_id: string }>>([]);
  const [selectedVideoFile, setSelectedVideoFile] = useState<File | null>(null);
  const [productSearchTerm, setProductSearchTerm] = useState("");
  
  const queryClient = useQueryClient();
  const fetchVideosFn = useServerFn(getAdminVideos);
  const fetchOptionsFn = useServerFn(getAdminVideoFormOptions);
  const createVideoUploadFn = useServerFn(createVideoUploadUrl);
  const discardVideoUploadFn = useServerFn(discardVideoUpload);
  const saveVideoFn = useServerFn(saveVideo);
  const deleteVideoFn = useServerFn(deleteVideo);
  const setVideoStatusFn = useServerFn(setVideoStatus);

  useEffect(() => {
    if (editingVideo) {
      setSelectedProductRefs(editingVideo.video_products?.map((vp: any) => vp.source_kind === "hub_product" ? ({ source_kind: "hub_product" as const, hub_product_id: vp.hub_product_id }) : ({ source_kind: "marketplace_product" as const, product_id: vp.product_id })) || []);
    } else {
      setSelectedProductRefs([]);
    }
  }, [editingVideo]);

  const { data: videos, isLoading, isError: isVideosError, error: videosError } = useQuery({
    queryKey: ["admin-videos"],
    queryFn: () => fetchVideosFn({ data: { limit: 100, includeScheduled: true } }),
  });

  const { data: formOptions, isLoading: isOptionsLoading, isError: isOptionsError } = useQuery({
    queryKey: ["admin-video-form-options"],
    queryFn: () => fetchOptionsFn(),
  });
  const allProducts = [
    ...(formOptions?.products ?? []).map((product: any) => ({ ...product, source_kind: "marketplace_product" as const, reference_id: product.id })),
    ...(formOptions?.hubProducts ?? []).map((product: any) => ({ ...product, source_kind: "hub_product" as const, reference_id: product.id, status: product.active ? "active" : "inactive" })),
  ];
  const categories = formOptions?.categories ?? [];
  const campaigns = formOptions?.campaigns ?? [];
  const filteredProducts = allProducts.filter((product) =>
    product.title.toLowerCase().includes(productSearchTerm.toLowerCase())
  );

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "published" | "draft" | "archived" }) => {
      await setVideoStatusFn({ data: { id, status } });
      const eventType = status === 'published' ? 'ADMIN_VIDEO_PUBLISHED' : 'ADMIN_VIDEO_UNPUBLISHED';
      void trackEvent(eventType, { video_id: id }).catch(console.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-videos"] });
      queryClient.invalidateQueries({ queryKey: ["rubi-admin-audit-history"] });
      toast.success("Video status updated");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Não foi possível alterar o status do vídeo."),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const result = await deleteVideoFn({ data: { id } });
      void trackEvent('ADMIN_VIDEO_DELETED', { video_id: id }).catch(console.error);
      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["admin-videos"] });
      queryClient.invalidateQueries({ queryKey: ["rubi-admin-audit-history"] });
      if (result.storageCleanupPending) toast.warning("Vídeo excluído; o arquivo ficou pendente de limpeza no Storage.");
      else toast.success("Vídeo excluído.");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Não foi possível excluir o vídeo."),
  });

  const filteredVideos = videos?.filter((v: any) => 
    v.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const externalUrl = String(formData.get("external_url") ?? "").trim() || null;
    let uploadedPath: string | null = null;

    try {
      if (selectedVideoFile && externalUrl) throw new Error("Escolha um arquivo enviado ou uma URL externa, não os dois.");
      if (selectedVideoFile) {
        const allowedTypes = ["video/mp4", "video/webm"];
        if (!allowedTypes.includes(selectedVideoFile.type) || selectedVideoFile.size <= 0 || selectedVideoFile.size > 50 * 1024 * 1024) {
          throw new Error("Envie um vídeo MP4 ou WebM com até 50 MB.");
        }
        const signed = await createVideoUploadFn({ data: {
          fileName: selectedVideoFile.name,
          contentType: selectedVideoFile.type as "video/mp4" | "video/webm",
          size: selectedVideoFile.size,
        } });
        const { error: uploadError } = await supabase.storage.from("videos")
          .uploadToSignedUrl(signed.path, signed.token, selectedVideoFile, {
            contentType: selectedVideoFile.type,
            upsert: false,
          });
        if (uploadError) throw uploadError;
        uploadedPath = signed.path;
      }

      const data = {
        id: editingVideo?.id,
        title: formData.get("title") as string,
        external_url: selectedVideoFile ? null : externalUrl,
        storage_path: selectedVideoFile ? uploadedPath : externalUrl ? null : editingVideo?.storage_path ?? null,
        category_id: String(formData.get("category_id") ?? "").trim() || null,
        status: (formData.get("status") as any) || 'draft',
        productRefs: selectedProductRefs,
        scheduled_for: String(formData.get("scheduled_for") ?? "").trim() ? new Date(String(formData.get("scheduled_for"))).toISOString() : null,
        campaign_id: String(formData.get("campaign_id") ?? "").trim() && formData.get("campaign_id") !== "none" ? String(formData.get("campaign_id")) : null,
      };

      const saved = await saveVideoFn({ data });
      if (saved.storageCleanupPending) toast.warning("Vídeo salvo; o arquivo anterior ficou pendente de limpeza.");
      else toast.success(editingVideo ? "Video updated" : "Video created");
      setIsDialogOpen(false);
      setEditingVideo(null);
      setSelectedProductRefs([]);
      setSelectedVideoFile(null);
      queryClient.invalidateQueries({ queryKey: ["admin-videos"] });
      queryClient.invalidateQueries({ queryKey: ["rubi-admin-audit-history"] });
    } catch (error) {
      if (uploadedPath) {
        try {
          await discardVideoUploadFn({ data: { path: uploadedPath } });
        } catch (cleanupError) {
          console.error("Video upload cleanup pending:", cleanupError);
        }
      }
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar o vídeo.");
    }
  };

  const toggleProduct = (product: any) => {
    const ref = product.source_kind === "hub_product"
      ? { source_kind: "hub_product" as const, hub_product_id: product.id }
      : { source_kind: "marketplace_product" as const, product_id: product.id };
    const key = product.id;
    setSelectedProductRefs((previous) => {
      const exists = previous.some((item) => item.source_kind === product.source_kind && (item.source_kind === "hub_product" ? item.hub_product_id : item.product_id) === key);
      return exists
        ? previous.filter((item) => !(item.source_kind === product.source_kind && (item.source_kind === "hub_product" ? item.hub_product_id : item.product_id) === key))
        : [...previous, ref];
    });
  };

  return (
    <div className="container mx-auto py-12 px-4 max-w-7xl space-y-8 pb-safe">
      <RubiPartnerCreatorReviewQueue />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-primary/10 text-primary border-primary/20 font-bold px-3">Management</Badge>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase italic">Video Commerce</h1>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="Filter videos..." 
              className="pl-10 w-64 bg-background/50 border-glass-border h-12 rounded-2xl focus:ring-primary/20 transition-all shadow-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <Button type="button" onClick={() => { setEditingVideo(null); setSelectedVideoFile(null); setIsDialogOpen(true); }} className="h-12 px-8 font-black uppercase tracking-tighter italic gap-2 rounded-2xl shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"><Plus className="w-4 h-4" />Novo vídeo</Button>
          <Button asChild type="button" variant="outline" className="h-12 px-5 rounded-2xl">
            <a href="/admin/videos/new">Novo vídeo ponte</a>
          </Button>
            <DialogContent className="bg-glass-fallback border-glass-border backdrop-blur-2xl text-foreground max-w-md rounded-[2.5rem] shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black tracking-tighter">
                  {editingVideo ? "EDITAR VÍDEO" : "ADICIONAR VÍDEO"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSave} className="space-y-6 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Title</Label>
                  <Input id="title" name="title" defaultValue={editingVideo?.title} required className="bg-white/5 border-glass-border rounded-xl h-12" />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="external_url" className="text-xs font-black uppercase tracking-widest text-muted-foreground">External URL (MP4)</Label>
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input id="external_url" name="external_url" defaultValue={editingVideo?.external_url} placeholder="https://..." className="pl-9 bg-white/5 border-glass-border rounded-xl h-12" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="video_file" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Upload nativo (MP4/WebM · até 50 MB)</Label>
                  <Input id="video_file" type="file" accept="video/mp4,video/webm" onChange={(event) => setSelectedVideoFile(event.target.files?.[0] ?? null)} className="bg-white/5 border-glass-border rounded-xl min-h-12 pt-2" />
                  {selectedVideoFile && <p className="text-xs text-primary">{selectedVideoFile.name} · {(selectedVideoFile.size / (1024 * 1024)).toFixed(1)} MB</p>}
                  <p className="text-[11px] text-muted-foreground">O upload usa URL temporária emitida exclusivamente para o Owner. Arquivos ficam em bucket privado.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Category</Label>
                    <Select name="category_id" defaultValue={editingVideo?.category_id}>
                      <SelectTrigger className="bg-white/5 border-glass-border rounded-xl h-12">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent className="bg-glass-fallback border-glass-border backdrop-blur-xl">
                        {categories.filter((cat: { id: string; name: string; is_active: boolean }) => cat.is_active).map((cat: { id: string; name: string; is_active: boolean }) => (
                          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Status</Label>
                    <Select name="status" defaultValue={editingVideo?.status || 'draft'}>
                      <SelectTrigger className="bg-white/5 border-glass-border rounded-xl h-12">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent className="bg-glass-fallback border-glass-border backdrop-blur-xl">
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Campaign</Label>
                    <Select name="campaign_id" defaultValue={editingVideo?.campaign_id}>
                      <SelectTrigger className="bg-white/5 border-glass-border rounded-xl h-12">
                        <SelectValue placeholder="No Campaign" />
                      </SelectTrigger>
                      <SelectContent className="bg-glass-fallback border-glass-border backdrop-blur-xl">
                        <SelectItem value="none">No Campaign</SelectItem>
                        {campaigns.map((campaign: { id: string; name: string; status: string }) => <SelectItem key={campaign.id} value={campaign.id}>{campaign.name} · {campaign.status}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="scheduled_for" className="text-xs font-black uppercase tracking-widest text-muted-foreground">Schedule Launch</Label>
                    <Input 
                      id="scheduled_for" 
                      name="scheduled_for" 
                      type="datetime-local" 
                      defaultValue={editingVideo?.scheduled_for ? new Date(editingVideo.scheduled_for).toISOString().slice(0, 16) : ""} 
                      className="bg-white/5 border-glass-border rounded-xl h-12" 
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Associated Products</Label>
                    <span className="text-[10px] font-bold text-primary tabular-nums">{selectedProductRefs.length} Selected</span>
                  </div>
                  
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-3 h-3" />
                    <Input 
                      placeholder="Search products..." 
                      className="pl-8 bg-white/5 border-glass-border h-9 text-xs rounded-lg"
                      value={productSearchTerm}
                      onChange={(e) => setProductSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="border border-glass-border rounded-xl bg-white/5 overflow-hidden">
                    <ScrollArea className="h-48">
                      <div className="p-2 space-y-1">
                        {filteredProducts?.map((product) => (
                          <div 
                            key={`${product.source_kind}:${product.id}`} 
                            className="flex items-center space-x-2 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group"
                            onClick={() => toggleProduct(product)}
                          >
                            <Checkbox 
                              checked={selectedProductRefs.some((item) => item.source_kind === product.source_kind && (item.source_kind === "hub_product" ? item.hub_product_id : item.product_id) === product.id)} 
                              onCheckedChange={() => toggleProduct(product)}
                              className="border-glass-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                            />
                            <span className="text-xs font-medium line-clamp-1 group-hover:text-primary transition-colors">
                              <span className="mr-2 rounded bg-muted px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide">{product.source_kind === "hub_product" ? "RUBI Store" : "Marketplace"}</span>{product.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 flex items-center gap-4">
                  <Upload className="w-6 h-6 text-primary" />
                  <div>
                    <p className="text-sm font-bold">Storage Upload</p>
                    <p className="text-xs text-muted-foreground">O bucket privado é provisionado automaticamente no primeiro upload autorizado do Owner. Aceita MP4/WebM até 50 MB; a reprodução usa URLs temporárias e não expõe o arquivo publicamente.</p>
                  </div>
                </div>

                <Button type="submit" className="w-full h-12 font-bold rounded-xl shadow-lg shadow-primary/20">
                  {editingVideo ? "UPDATE" : "SAVE VIDEO"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isVideosError && <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">Não foi possível carregar os vídeos: {videosError instanceof Error ? videosError.message : "erro desconhecido"}. Tente atualizar a página.</div>}
      {isOptionsError && <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">Não foi possível carregar produtos, categorias e campanhas. Atualize a página antes de editar vídeos.</div>}
      {isOptionsLoading && <div className="rounded-xl border p-4 text-sm text-muted-foreground">Carregando produtos, categorias e campanhas reais…</div>}
      <div className="bg-glass-fallback border border-glass-border rounded-[2.5rem] backdrop-blur-xl overflow-hidden shadow-2xl elevation-1 reveal-on-scroll">
        <div className="hidden lg:block">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="hover:bg-transparent border-glass-border">
                <TableHead className="font-black text-xs uppercase tracking-widest text-muted-foreground py-6 pl-8">Video</TableHead>
                <TableHead className="font-black text-xs uppercase tracking-widest text-muted-foreground">Category</TableHead>
                <TableHead className="font-black text-xs uppercase tracking-widest text-muted-foreground">Products</TableHead>
                <TableHead className="font-black text-xs uppercase tracking-widest text-muted-foreground text-center">Status</TableHead>
                <TableHead className="font-black text-xs uppercase tracking-widest text-muted-foreground text-right pr-8">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                [...Array(3)].map((_, i) => (
                  <TableRow key={i} className="border-glass-border">
                    <TableCell className="pl-8 py-6"><div className="h-4 w-48 bg-muted animate-pulse rounded" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-muted animate-pulse rounded" /></TableCell>
                    <TableCell><div className="h-4 w-20 bg-muted animate-pulse rounded" /></TableCell>
                    <TableCell className="text-center"><div className="h-6 w-16 mx-auto bg-muted animate-pulse rounded-full" /></TableCell>
                    <TableCell className="text-right pr-8"><div className="h-8 w-24 ml-auto bg-muted animate-pulse rounded" /></TableCell>
                  </TableRow>
                ))
              ) : filteredVideos?.length ? filteredVideos.map((video: any) => (
                <TableRow key={video.id} className="hover:bg-white/5 border-glass-border transition-colors group">
                  <TableCell className="font-bold py-6 pl-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/20 group-hover:scale-110 transition-transform duration-500">
                        <Play className="w-4 h-4 text-primary" />
                      </div>
                      <span className="line-clamp-1 max-w-xs">{video.title}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-muted-foreground uppercase text-[10px] tracking-wider">
                    {video.categories?.name || 'Sem categoria'}
                  </TableCell>
                  <TableCell className="font-bold tabular-nums">
                    {video.video_products?.length || 0} Products
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge className={`rounded-full px-3 py-0.5 text-[10px] font-black uppercase ${
                      video.status === 'published' 
                        ? 'bg-green-500/10 text-green-500 border-green-500/20' 
                        : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                    }`}>
                      {video.status}
                      {video.scheduled_for && new Date(video.scheduled_for) > new Date() && (
                        <span className="ml-1 opacity-50">• SCHEDULED</span>
                      )}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-8">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground bg-white/5 hover:bg-white/10 border border-white/5 transition-all"
                        onClick={() => updateStatusMutation.mutate({ 
                          id: video.id, 
                          status: video.status === 'published' ? 'draft' : 'published',
                        })}
                      >
                        {video.status === 'published' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 rounded-xl text-muted-foreground hover:text-foreground bg-white/5 hover:bg-white/10 border border-white/5 transition-all"
                        onClick={() => {
                          setEditingVideo(video);
                          setIsDialogOpen(true);
                        }}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 rounded-xl text-destructive hover:text-destructive hover:bg-destructive/10 bg-white/5 border border-white/5 transition-all"
                        onClick={() => {
                          if (confirm("Delete this video commerce entry?")) {
                            deleteMutation.mutate(video.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow><TableCell colSpan={5} className="py-12 text-center text-sm text-muted-foreground">{searchTerm ? "Nenhum vídeo corresponde à busca." : "Nenhum vídeo cadastrado ainda."}</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="lg:hidden divide-y divide-glass-border">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="p-6 space-y-4 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-muted" />
                  <div className="h-4 w-32 bg-muted rounded" />
                </div>
              </div>
            ))
          ) : filteredVideos?.length ? filteredVideos.map((video: any) => (
            <div key={video.id} className="p-6 space-y-4 hover:bg-white/5 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/20">
                    <Play className="w-4 h-4 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-sm line-clamp-2">{video.title}</h3>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase text-muted-foreground">{video.categories?.name || 'Uncategorized'}</span>
                      <Badge className={`rounded-full px-2 py-0 text-[8px] font-black uppercase ${
                        video.status === 'published' 
                          ? 'bg-green-500/10 text-green-500' 
                          : 'bg-yellow-500/10 text-yellow-500'
                      }`}>
                        {video.status}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold opacity-50 uppercase tracking-tighter">
                    {video.video_products?.length || 0} Products
                  </span>
                </div>
              </div>

              {video.scheduled_for && new Date(video.scheduled_for) > new Date() && (
                <div className="p-2 rounded-lg bg-primary/5 border border-primary/10 text-[9px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  Agendado: {new Date(video.scheduled_for).toLocaleString("pt-BR")}
                </div>
              )}
              
              <div className="flex items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2">
                  <Button size="icon" variant="ghost" className="h-9 w-9 bg-white/5 border border-white/5" onClick={() => updateStatusMutation.mutate({ id: video.id, status: video.status === 'published' ? 'draft' : 'published' })}>
                    {video.status === 'published' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="icon" variant="ghost" aria-label="Pré-visualizar vídeo" className="h-9 w-9 bg-white/5 border border-white/5" onClick={() => setPreviewVideo(video)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-9 w-9 bg-white/5 border border-white/5" onClick={() => { setEditingVideo(video); setIsDialogOpen(true); }}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-9 w-9 bg-destructive/10 text-destructive border border-destructive/10" onClick={() => { if (confirm("Excluir este vídeo?")) deleteMutation.mutate(video.id); }}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          )) : <div className="p-8 text-center text-sm text-muted-foreground">{searchTerm ? "Nenhum vídeo corresponde à busca." : "Nenhum vídeo cadastrado ainda."}</div>}
        </div>
        <RubiAdminAuditHistory entityTypes={["video"]} title="Histórico de vídeos" description="Criação, edição, publicação, agendamento, arquivamento e exclusão auditados." />
      </div>
      <Dialog open={!!previewVideo} onOpenChange={(open) => { if (!open) setPreviewVideo(null); }}>
        <DialogContent className="max-w-3xl rounded-3xl border-glass-border bg-card/95 backdrop-blur-xl">
          <DialogHeader><DialogTitle>Prévia do vídeo</DialogTitle></DialogHeader>
          {previewVideo?.playback_url ? <video key={previewVideo.id} controls playsInline preload="metadata" className="max-h-[65vh] w-full rounded-2xl bg-black" src={previewVideo.playback_url} poster={previewVideo.thumbnail_url || undefined}>Seu navegador não suporta vídeo.</video> : previewVideo?.external_link ? <div className="rounded-2xl border border-primary/15 bg-primary/[0.035] p-6 text-center"><p className="font-bold">Destino externo</p><p className="mt-1 text-sm text-muted-foreground">Este endereço abre a plataforma de origem; não é uma incorporação de player dentro do RUBI.</p><a href={previewVideo.external_link} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex font-bold text-primary underline">Abrir vídeo na plataforma</a></div> : <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">Prévia temporária indisponível para este registro.</div>}
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-bold">{previewVideo?.title}</p><p className="text-xs text-muted-foreground">{previewVideo?.status} · {previewVideo?.scheduled_for ? new Date(previewVideo.scheduled_for).toLocaleString("pt-BR") : "Sem agendamento"}</p></div><Badge variant="outline">{previewVideo?.video_products?.length || 0} vínculos de produto</Badge></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}