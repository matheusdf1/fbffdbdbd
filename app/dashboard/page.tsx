'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { supabase, Channel } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Youtube, Plus, LogOut, FileText, Trash2 } from 'lucide-react';

export default function DashboardPage() {
  const { user, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newChannel, setNewChannel] = useState({
    name: '',
    niche: '',
    status: 'planejamento' as const,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      loadChannels();
    }
  }, [user]);

  const loadChannels = async () => {
    try {
      const { data, error } = await supabase
        .from('channels')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setChannels(data || []);
    } catch (error) {
      console.error('Erro ao carregar canais:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      const { error } = await supabase.from('channels').insert([
        {
          user_id: user.id,
          ...newChannel,
        },
      ]);

      if (error) throw error;

      setNewChannel({ name: '', niche: '', status: 'planejamento' });
      setIsDialogOpen(false);
      loadChannels();
    } catch (error) {
      console.error('Erro ao criar canal:', error);
    }
  };

  const handleDeleteChannel = async (id: string) => {
    try {
      const { error } = await supabase.from('channels').delete().eq('id', id);
      if (error) throw error;
      loadChannels();
    } catch (error) {
      console.error('Erro ao deletar canal:', error);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; label: string }> = {
      ativo: { className: 'bg-green-500/10 text-green-500 border-green-500/20', label: 'Ativo' },
      pausado: { className: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20', label: 'Pausado' },
      planejamento: { className: 'bg-blue-500/10 text-blue-500 border-blue-500/20', label: 'Planejamento' },
    };
    const config = variants[status] || variants.planejamento;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-zinc-400">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-500/10 rounded-lg">
              <Youtube className="w-6 h-6 text-orange-500" />
            </div>
            <h1 className="text-xl font-bold text-white">Dark Video</h1>
          </div>
          <Button
            onClick={handleSignOut}
            variant="ghost"
            className="text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Meus Canais</h2>
            <p className="text-zinc-400">Gerencie seus canais YouTube faceless</p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => router.push('/gerador')}
              variant="outline"
              className="border-zinc-700 text-white hover:bg-zinc-800"
            >
              <FileText className="w-4 h-4 mr-2" />
              Gerador de Roteiro
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-orange-500 hover:bg-orange-600 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Novo Canal
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
                <DialogHeader>
                  <DialogTitle>Criar Novo Canal</DialogTitle>
                  <DialogDescription className="text-zinc-400">
                    Adicione um novo canal para gerenciar
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateChannel} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-zinc-300">
                      Nome do Canal
                    </Label>
                    <Input
                      id="name"
                      value={newChannel.name}
                      onChange={(e) => setNewChannel({ ...newChannel, name: e.target.value })}
                      placeholder="Ex: Histórias Misteriosas"
                      required
                      className="bg-zinc-800 border-zinc-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="niche" className="text-zinc-300">
                      Nicho
                    </Label>
                    <Input
                      id="niche"
                      value={newChannel.niche}
                      onChange={(e) => setNewChannel({ ...newChannel, niche: e.target.value })}
                      placeholder="Ex: Terror, Curiosidades, Educação"
                      required
                      className="bg-zinc-800 border-zinc-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status" className="text-zinc-300">
                      Status
                    </Label>
                    <Select
                      value={newChannel.status}
                      onValueChange={(value: any) => setNewChannel({ ...newChannel, status: value })}
                    >
                      <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-800 border-zinc-700">
                        <SelectItem value="planejamento">Planejamento</SelectItem>
                        <SelectItem value="ativo">Ativo</SelectItem>
                        <SelectItem value="pausado">Pausado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white">
                    Criar Canal
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {channels.length === 0 ? (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Youtube className="w-16 h-16 text-zinc-700 mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                Nenhum canal cadastrado
              </h3>
              <p className="text-zinc-400 mb-6">
                Comece criando seu primeiro canal YouTube faceless
              </p>
              <Button
                onClick={() => setIsDialogOpen(true)}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeiro Canal
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {channels.map((channel) => (
              <Card key={channel.id} className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-500/10 rounded">
                        <Youtube className="w-5 h-5 text-orange-500" />
                      </div>
                      <div>
                        <CardTitle className="text-white text-lg">{channel.name}</CardTitle>
                        <CardDescription className="text-zinc-500">{channel.niche}</CardDescription>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteChannel(channel.id)}
                      className="text-zinc-400 hover:text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    {getStatusBadge(channel.status)}
                    <span className="text-xs text-zinc-500">
                      {new Date(channel.created_at).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
