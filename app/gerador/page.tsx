'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Sparkles, Copy, Check } from 'lucide-react';

export default function GeradorPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tema, setTema] = useState('');
  const [roteiro, setRoteiro] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handleGerar = async () => {
    if (!tema.trim()) return;

    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 2000));

    const roteiroGerado = `# ROTEIRO: ${tema}

## INTRODUÇÃO (0:00 - 0:30)
- Hook inicial chamativo para prender a atenção
- Apresentação do tema: "${tema}"
- Preview do que será abordado

## DESENVOLVIMENTO (0:30 - 4:00)

### Ponto 1: Contexto
- Explicação detalhada do contexto
- Dados e informações relevantes
- Exemplos práticos

### Ponto 2: Aprofundamento
- Análise mais profunda do tema
- Curiosidades e fatos interessantes
- Conexões com outros assuntos

### Ponto 3: Impacto
- Como isso afeta o público
- Aplicações práticas
- Lições aprendidas

## CONCLUSÃO (4:00 - 5:00)
- Resumo dos pontos principais
- Call-to-action (curtir, comentar, se inscrever)
- Teaser para o próximo vídeo

## NOTAS DE PRODUÇÃO
- Tom: Informativo e envolvente
- Ritmo: Dinâmico com pausas estratégicas
- Visual: Incluir B-roll e gráficos quando mencionar dados
- Música: Background sutil que não compita com a narração
`;

    setRoteiro(roteiroGerado);
    setLoading(false);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(roteiro);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-zinc-400">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <Button
            onClick={() => router.push('/dashboard')}
            variant="ghost"
            className="text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar ao Dashboard
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Gerador de Roteiro</h2>
          <p className="text-zinc-400">Crie roteiros profissionais para seus vídeos faceless</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-orange-500" />
                Configuração
              </CardTitle>
              <CardDescription className="text-zinc-400">
                Insira o tema do seu vídeo
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tema" className="text-zinc-300">
                  Tema do Vídeo
                </Label>
                <Textarea
                  id="tema"
                  placeholder="Ex: 5 Mistérios Não Resolvidos da História..."
                  value={tema}
                  onChange={(e) => setTema(e.target.value)}
                  rows={4}
                  className="bg-zinc-800 border-zinc-700 text-white placeholder:text-zinc-500 resize-none"
                />
              </div>
              <Button
                onClick={handleGerar}
                disabled={!tema.trim() || loading}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white"
              >
                {loading ? (
                  <>
                    <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                    Gerando...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Gerar Roteiro
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-white">Resultado</CardTitle>
                {roteiro && (
                  <Button
                    onClick={handleCopy}
                    variant="ghost"
                    size="sm"
                    className="text-zinc-400 hover:text-white hover:bg-zinc-800"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copiar
                      </>
                    )}
                  </Button>
                )}
              </div>
              <CardDescription className="text-zinc-400">
                Seu roteiro personalizado
              </CardDescription>
            </CardHeader>
            <CardContent>
              {roteiro ? (
                <div className="bg-zinc-800 rounded-lg p-4 max-h-[600px] overflow-y-auto">
                  <pre className="text-sm text-zinc-300 whitespace-pre-wrap font-mono">
                    {roteiro}
                  </pre>
                </div>
              ) : (
                <div className="bg-zinc-800 rounded-lg p-12 flex flex-col items-center justify-center text-center">
                  <Sparkles className="w-12 h-12 text-zinc-700 mb-4" />
                  <p className="text-zinc-500">
                    Insira um tema e clique em gerar para criar seu roteiro
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
