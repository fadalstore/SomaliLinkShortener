import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Link2, ExternalLink, Copy, RefreshCw, CheckCircle2, XCircle } from 'lucide-react';
import { ProgressTracker } from './progress-tracker';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { type BypassRequest } from '@shared/schema';

export function BypassTool() {
  const [url, setUrl] = useState('');
  const [currentRequestId, setCurrentRequestId] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createBypassMutation = useMutation({
    mutationFn: async (originalUrl: string) => {
      const response = await apiRequest('POST', '/api/bypass', { originalUrl });
      return response.json();
    },
    onSuccess: (data: BypassRequest) => {
      setCurrentRequestId(data.id);
      // Force clear all cached data and refetch
      queryClient.invalidateQueries({ queryKey: ['/api/bypass'] });
      queryClient.removeQueries({ queryKey: ['/api/bypass'] });
    },
    onError: (error: Error) => {
      toast({
        variant: 'destructive',
        title: 'Khalad',
        description: error.message || 'Ma awoodin inaan codsiga sameeyo',
      });
    },
  });

  const { data: bypassRequest, isLoading } = useQuery<BypassRequest>({
    queryKey: ['/api/bypass', currentRequestId],
    enabled: !!currentRequestId,
    refetchInterval: (query) => {
      const data = query.state.data as BypassRequest | undefined;
      if (!data || data.status === 'completed' || data.status === 'failed') {
        return false;
      }
      return 1000; // Poll every 1 second while processing
    },
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // Don't cache old data
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      toast({
        variant: 'destructive',
        title: 'Khalad',
        description: 'Fadlan gali URL-ka aad rabto inaad bypass gareeyso',
      });
      return;
    }

    try {
      new URL(url);
    } catch {
      toast({
        variant: 'destructive',
        title: 'URL khalad ah',
        description: 'Fadlan gali URL sax ah (tusaale: https://ouo.io/abc123)',
      });
      return;
    }

    createBypassMutation.mutate(url);
  };

  const handleRetry = () => {
    if (url) {
      createBypassMutation.mutate(url);
    }
  };

  const handleReset = () => {
    setUrl('');
    setCurrentRequestId(null);
    // Clear all cache when resetting
    queryClient.clear();
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: 'La koobiyeeyay',
        description: 'URL-ka waa la koobiyeeyay clipboard-ka',
      });
    } catch {
      toast({
        variant: 'destructive',
        title: 'Khalad',
        description: 'Ma awoodin inaan koobiyeeyo',
      });
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-6">
          {/* URL Input Section */}
          <form onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label htmlFor="url-input" className="block text-sm font-medium text-foreground">
                Gali URL-ka gaagaaban
              </label>
              <div className="flex space-x-3">
                <div className="flex-1 relative">
                  <Input
                    id="url-input"
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://ouo.io/abc123 ama https://adf.ly/xyz789"
                    className="pr-10"
                    data-testid="input-url"
                    disabled={createBypassMutation.isPending}
                  />
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <Link2 className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
                <Button 
                  type="submit"
                  disabled={createBypassMutation.isPending}
                  data-testid="button-bypass-start"
                >
                  {createBypassMutation.isPending ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      <span className="hidden sm:inline">Bilowga...</span>
                      <span className="sm:hidden">Bilowga</span>
                    </>
                  ) : (
                    <>
                      <span className="hidden sm:inline">Bilow Bypass</span>
                      <span className="sm:hidden">Bilow</span>
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                La taageeraa: ouo.io, adf.ly, linkvertise, shorteners kale
              </p>
            </div>
          </form>

          {/* Progress Section */}
          {bypassRequest && (
            <div data-testid="section-progress">
              <ProgressTracker request={bypassRequest} />
            </div>
          )}

          {/* Result Section */}
          {bypassRequest && (bypassRequest.status === 'completed' || bypassRequest.status === 'failed') && (
            <div data-testid="section-result">
              {bypassRequest.status === 'completed' && bypassRequest.finalUrl ? (
                <Alert className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <AlertDescription>
                    <div className="space-y-3">
                      <div>
                        <h3 className="text-sm font-medium text-green-800 dark:text-green-200">
                          Guuleysan!
                        </h3>
                        <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                          URL-ka dhabta ah la helay
                        </p>
                      </div>
                      
                      <div className="p-3 bg-white dark:bg-gray-800 rounded border">
                        <p className="text-xs text-muted-foreground mb-1">Final URL:</p>
                        <div className="flex items-center space-x-2">
                          <span 
                            className="text-sm font-mono text-foreground break-all flex-1"
                            data-testid="text-final-url"
                          >
                            {bypassRequest.finalUrl}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => copyToClipboard(bypassRequest.finalUrl!)}
                            title="Copy URL"
                            data-testid="button-copy-url"
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          asChild
                          className="bg-green-600 hover:bg-green-700"
                          data-testid="button-open-link"
                        >
                          <a href={bypassRequest.finalUrl!} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-3 w-3 mr-1" />
                            Fur Link-ka
                          </a>
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={handleReset}
                          data-testid="button-new-bypass"
                        >
                          <RefreshCw className="h-3 w-3 mr-1" />
                          Bypass cusub
                        </Button>
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert variant="destructive">
                  <XCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-3">
                      <div>
                        <h3 className="text-sm font-medium">Khalad ayaa dhacay</h3>
                        <p className="text-xs mt-1" data-testid="text-error-message">
                          {bypassRequest.errorMessage || 'Ma awoodin inaan bypass gareeyo link-kan'}
                        </p>
                      </div>
                      
                      <details className="text-xs">
                        <summary className="cursor-pointer hover:opacity-80">
                          Sababaha suurtogalka ah
                        </summary>
                        <ul className="list-disc list-inside mt-2 space-y-1 opacity-75">
                          <li>Link-ku wuu dhimay ama ma jiro</li>
                          <li>Service-ka bypass waa la joojiyay</li>
                          <li>Wakhti dhamaad (timeout)</li>
                          <li>Internet connection khalad</li>
                        </ul>
                      </details>

                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleRetry}
                        disabled={createBypassMutation.isPending}
                        data-testid="button-retry"
                      >
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Isku day mar kale
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
