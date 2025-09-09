import { Card, CardContent } from '@/components/ui/card';
import { BypassTool } from '@/components/bypass-tool';
import { Wand2, Link2, Zap, Plus } from 'lucide-react';

export default function Home() {
  const supportedServices = [
    { name: 'ouo.io', status: 'Automated', color: 'bg-blue-500' },
    { name: 'adf.ly', status: 'Automated', color: 'bg-green-500' },
    { name: 'linkvertise', status: 'Automated', color: 'bg-purple-500' },
    { name: 'Kale', status: 'Coming soon', color: 'bg-orange-500' },
  ];

  const instructions = [
    {
      step: 1,
      title: 'Kobi URL-ka gaagaaban',
      description: 'Kobi link-ka aad rabto inaad bypass gareeyso (tusaale: https://ouo.io/abc123)',
    },
    {
      step: 2,
      title: 'Paste garee URL-ka',
      description: 'Gali URL-ka sanduuqa kore ku yaal',
    },
    {
      step: 3,
      title: 'Riix "Bilow Bypass"',
      description: 'Tool-ku otomatik ahaan ayuu bilaabi doonaa bypass process-ka',
    },
    {
      step: 4,
      title: 'Sug ilaa dhammaadka',
      description: 'URL-ka dhabta ah ayaa la siin doonaa markaas',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <Card>
        <CardContent className="p-6 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Wand2 className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Automatic Link Bypass
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Gali linkiyada gaagaaban (ouo.io, adfly, iwm) oo si otomatik ah u dhaaf bogagga xaqiijinta. 
            Hal riix oo uun ayaad u baahan tahay!
          </p>
        </CardContent>
      </Card>

      {/* Main Bypass Tool */}
      <BypassTool />

      {/* Supported Services */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Services-yada la taageeraa
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {supportedServices.map((service, index) => (
              <div 
                key={index} 
                className="flex items-center space-x-3 p-3 bg-secondary/30 rounded-lg"
                data-testid={`service-${service.name.toLowerCase().replace('.', '-')}`}
              >
                <div className={`w-8 h-8 ${service.color} rounded-full flex items-center justify-center`}>
                  {service.name === 'Kale' ? (
                    <Plus className="text-white text-xs" />
                  ) : (
                    <Link2 className="text-white text-xs" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-sm text-foreground">{service.name}</p>
                  <p className="text-xs text-muted-foreground">{service.status}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Sida loo isticmaalo
          </h3>
          <div className="space-y-4">
            {instructions.map((instruction, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-xs font-bold">
                    {instruction.step}
                  </div>
                </div>
                <div>
                  <p className="font-medium text-foreground">{instruction.title}</p>
                  <p className="text-sm text-muted-foreground">{instruction.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
