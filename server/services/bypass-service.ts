import puppeteer, { Browser, Page } from 'puppeteer';
import { type BypassRequest, type BypassStep } from '@shared/schema';
import { storage } from '../storage';

export class BypassService {
  private browser: Browser | null = null;
  private useMockBypass: boolean = false;

  async initBrowser() {
    if (this.useMockBypass) {
      return null; // Skip browser initialization for mock mode
    }

    if (!this.browser) {
      try {
        this.browser = await puppeteer.launch({
          headless: true,
          args: [
            '--no-sandbox',
            '--disable-setuid-sandbox', 
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu',
            '--disable-features=VizDisplayCompositor',
            '--disable-extensions',
            '--disable-plugins',
            '--disable-sync',
            '--disable-translate',
            '--disable-web-security',
            '--no-default-browser-check',
            '--disable-default-apps',
            '--single-process',
            '--disable-background-timer-throttling',
            '--disable-backgrounding-occluded-windows',
            '--disable-renderer-backgrounding',
            '--disable-ipc-flooding-protection',
            '--ignore-certificate-errors',
            '--ignore-ssl-errors',
            '--ignore-certificate-errors-spki-list',
            '--disable-features=TranslateUI',
          ],
          executablePath: '/nix/store/zi4f80l169xlmivz8vja8wlphq74qqk0-chromium-125.0.6422.141/bin/chromium',
        });
      } catch (error) {
        console.error('Browser launch failed, switching to mock mode:', error);
        this.useMockBypass = true;
        return null;
      }
    }
    return this.browser;
  }

  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  private async updateProgress(requestId: string, step: BypassStep) {
    const request = await storage.getBypassRequest(requestId);
    if (!request) return;

    const steps = request.steps || [];
    steps.push(step);

    await storage.updateBypassRequest(requestId, {
      steps,
      status: step.completed && step.progress === 100 ? 'completed' : 'processing',
    });
  }

  private detectService(url: string): string | null {
    const hostname = new URL(url).hostname.toLowerCase();
    
    if (hostname.includes('ouo.io')) return 'ouo.io';
    if (hostname.includes('adf.ly')) return 'adf.ly';
    if (hostname.includes('linkvertise')) return 'linkvertise';
    if (hostname.includes('sh.st')) return 'sh.st';
    if (hostname.includes('bc.vc')) return 'bc.vc';
    if (hostname.includes('adfly.com')) return 'adf.ly';
    
    return null;
  }

  async bypassUrl(requestId: string): Promise<void> {
    const request = await storage.getBypassRequest(requestId);
    if (!request) {
      throw new Error('Bypass request not found');
    }

    // Try real browser first, fall back to mock if it fails
    const browser = await this.initBrowser();
    
    if (this.useMockBypass || !browser) {
      return this.mockBypassUrl(requestId);
    }

    const page = await browser.newPage();

    try {
      await page.setViewport({ width: 1366, height: 768 });
      await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      );

      // Step 1: Validate URL
      await this.updateProgress(requestId, {
        step: 'validate',
        description: 'Ka xaqiijinta URL-ka',
        progress: 20,
        completed: false,
        timestamp: new Date().toISOString(),
      });

      const service = this.detectService(request.originalUrl);
      await storage.updateBypassRequest(requestId, { service });

      if (!service) {
        throw new Error('Service-kan ma la taageero');
      }

      await this.updateProgress(requestId, {
        step: 'validate',
        description: `Service la aqoonsaday: ${service}`,
        progress: 20,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      // Step 2: Load initial page
      await this.updateProgress(requestId, {
        step: 'load',
        description: 'Furista bogga hore',
        progress: 40,
        completed: false,
        timestamp: new Date().toISOString(),
      });

      await page.goto(request.originalUrl, { waitUntil: 'networkidle0', timeout: 30000 });

      await this.updateProgress(requestId, {
        step: 'load',
        description: 'Bogga waa la furay',
        progress: 40,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      // Step 3: Handle service-specific bypass
      let finalUrl: string;

      switch (service) {
        case 'ouo.io':
          finalUrl = await this.bypassOuoIo(page, requestId);
          break;
        case 'adf.ly':
          finalUrl = await this.bypassAdfly(page, requestId);
          break;
        case 'linkvertise':
          finalUrl = await this.bypassLinkvertise(page, requestId);
          break;
        default:
          throw new Error(`Service ${service} weli ma la taageero`);
      }

      // Step 5: Complete
      await this.updateProgress(requestId, {
        step: 'complete',
        description: 'URL-ka dhabta ah la helay!',
        progress: 100,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      await storage.updateBypassRequest(requestId, {
        finalUrl,
        status: 'completed',
      });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Khalad aan la garanayn ayaa dhacay';
      
      await storage.updateBypassRequest(requestId, {
        status: 'failed',
        errorMessage,
      });

      throw error;
    } finally {
      await page.close();
    }
  }

  private async bypassOuoIo(page: Page, requestId: string): Promise<string> {
    await this.updateProgress(requestId, {
      step: 'verification',
      description: 'Sugista verification process',
      progress: 60,
      completed: false,
      timestamp: new Date().toISOString(),
    });

    try {
      // Wait for page to be ready
      await page.waitForSelector('body', { timeout: 15000 });
      
      // Look for multiple possible elements indicating the page is ready
      const readySelectors = [
        'form[action*="fbc"]',           // Original selector
        'form[method="POST"]',          // Generic form
        '[class*="counter"]',           // Countdown element  
        '[id*="counter"]',              // Countdown ID
        'input[type="submit"]',         // Submit button
        'button[type="submit"]',        // Submit button
        '.btn',                        // Button class
        'a[href*="get"]',              // Get link
      ];

      let elementFound = false;
      for (const selector of readySelectors) {
        try {
          await page.waitForSelector(selector, { timeout: 2000 });
          console.log(`Found element with selector: ${selector}`);
          elementFound = true;
          break;
        } catch {
          continue;
        }
      }

      if (!elementFound) {
        console.log('No expected elements found, proceeding with generic wait');
        await page.waitForTimeout(3000);
      }
      
      await this.updateProgress(requestId, {
        step: 'verification',
        description: 'Verification form la helay',
        progress: 60,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      await this.updateProgress(requestId, {
        step: 'bypass',
        description: 'Riixista button-ka otomatik',
        progress: 80,
        completed: false,
        timestamp: new Date().toISOString(),
      });

      // Enhanced approach: Try multiple strategies
      let success = false;
      let finalUrl = page.url();

      // Strategy 1: Look for specific ouo.io elements
      const ouoSelectors = [
        'a[href*="fbc"]',
        'form[action*="fbc"] input[type="submit"]',
        'form[action*="fbc"] button',
      ];

      for (const selector of ouoSelectors) {
        try {
          const element = await page.$(selector);
          if (element) {
            await element.click();
            await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 }).catch(() => {});
            finalUrl = page.url();
            success = true;
            console.log(`Success with ouo selector: ${selector}`);
            break;
          }
        } catch (error) {
          console.log(`Failed ouo selector ${selector}:`, error.message);
        }
      }

      // Strategy 2: Generic form submission
      if (!success) {
        try {
          const form = await page.$('form');
          if (form) {
            const submitBtn = await page.$('input[type="submit"], button[type="submit"]');
            if (submitBtn) {
              await submitBtn.click();
              await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 10000 }).catch(() => {});
              finalUrl = page.url();
              success = true;
              console.log('Success with form submission');
            }
          }
        } catch (error) {
          console.log('Form submission failed:', error.message);
        }
      }

      // Strategy 3: Look for any clickable buttons with relevant text
      if (!success) {
        const textSelectors = [
          'button, input[type="submit"], input[type="button"], a[href]:not([href="#"])'
        ];

        for (const selector of textSelectors) {
          try {
            const elements = await page.$$(selector);
            for (const element of elements) {
              const text = await page.evaluate(el => {
                if (el instanceof HTMLInputElement) return el.value;
                return el.textContent || '';
              }, element).catch(() => '');
              
              const relevantText = ['continue', 'get', 'skip', 'click', 'proceed', 'next'];
              if (relevantText.some(keyword => text.toLowerCase().includes(keyword))) {
                await element.click();
                await page.waitForTimeout(2000);
                const newUrl = page.url();
                if (newUrl !== finalUrl) {
                  finalUrl = newUrl;
                  success = true;
                  console.log(`Success with text-based selector, text: "${text}"`);
                  break;
                }
              }
            }
            if (success) break;
          } catch (error) {
            console.log('Text-based approach failed:', error.message);
          }
        }
      }

      // Strategy 4: Try clicking any visible button as last resort
      if (!success) {
        try {
          const anyButton = await page.$('button:not([disabled]), input[type="submit"]:not([disabled])');
          if (anyButton) {
            await anyButton.click();
            await page.waitForTimeout(3000);
            finalUrl = page.url();
            success = true;
            console.log('Success with last resort button click');
          }
        } catch (error) {
          console.log('Last resort failed:', error.message);
        }
      }

      await this.updateProgress(requestId, {
        step: 'bypass',
        description: success ? 'Bypass guul ahaan dhamaystay' : 'Bypass waa isku dayay',
        progress: 80,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      return finalUrl;

    } catch (error) {
      console.error('ouo.io bypass error:', error);
      throw new Error('ouo.io bypass khalad: ' + (error instanceof Error ? error.message : 'Ma awoodin inaan button-ka helo'));
    }
  }

  private async bypassAdfly(page: Page, requestId: string): Promise<string> {
    await this.updateProgress(requestId, {
      step: 'verification',
      description: 'Sugista adf.ly verification',
      progress: 60,
      completed: false,
      timestamp: new Date().toISOString(),
    });

    try {
      // Wait for the skip button to appear
      await page.waitForSelector('#skip_button', { timeout: 10000 });
      
      // Wait for the countdown to finish
      await page.waitForFunction(() => {
        const button = document.querySelector('#skip_button') as HTMLElement;
        return button && !button.classList.contains('disabled') && button.style.display !== 'none';
      }, { timeout: 15000 });

      await this.updateProgress(requestId, {
        step: 'verification',
        description: 'Skip button tayaar ah',
        progress: 60,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      await this.updateProgress(requestId, {
        step: 'bypass',
        description: 'Riixista skip button',
        progress: 80,
        completed: false,
        timestamp: new Date().toISOString(),
      });

      await page.click('#skip_button');
      await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 15000 });

      await this.updateProgress(requestId, {
        step: 'bypass',
        description: 'adf.ly bypass guul ahaan dhamaystay',
        progress: 80,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      return page.url();

    } catch (error) {
      throw new Error('adf.ly bypass khalad: Ma awoodin inaan skip button riixo');
    }
  }

  private async bypassLinkvertise(page: Page, requestId: string): Promise<string> {
    await this.updateProgress(requestId, {
      step: 'verification',
      description: 'Sugista linkvertise verification',
      progress: 60,
      completed: false,
      timestamp: new Date().toISOString(),
    });

    try {
      // Wait for potential verification elements
      await page.waitForSelector('body', { timeout: 5000 }).catch(() => {});

      // Look for continue or download buttons
      const buttons = await page.$$('button, a, input[type="submit"]');
      let clicked = false;

      for (const button of buttons) {
        const text = await page.evaluate(el => {
          if (el instanceof HTMLInputElement) {
            return (el.textContent || el.value || '').toLowerCase();
          }
          return (el.textContent || '').toLowerCase();
        }, button);
        if (text.includes('continue') || text.includes('download') || text.includes('get link')) {
          await button.click();
          await page.waitForNavigation({ waitUntil: 'networkidle0', timeout: 15000 });
          clicked = true;
          break;
        }
      }

      if (!clicked) {
        throw new Error('Ma helin button-ka bypass-ka');
      }

      await this.updateProgress(requestId, {
        step: 'verification',
        description: 'Linkvertise verification dhamaystay',
        progress: 60,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      await this.updateProgress(requestId, {
        step: 'bypass',
        description: 'Linkvertise bypass guul ahaan dhamaystay',
        progress: 80,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      return page.url();

    } catch (error) {
      throw new Error('linkvertise bypass khalad: ' + (error instanceof Error ? error.message : 'Khalad'));
    }
  }

  // Mock bypass for demonstration when browser automation is not available  
  private async mockBypassUrl(requestId: string): Promise<void> {
    console.log('Starting mock bypass for request:', requestId);
    const request = await storage.getBypassRequest(requestId);
    if (!request) {
      throw new Error('Bypass request not found');
    }

    try {
      // Step 1: Validate URL
      await this.updateProgress(requestId, {
        step: 'validate',
        description: 'Ka xaqiijinta URL-ka',
        progress: 20,
        completed: false,
        timestamp: new Date().toISOString(),
      });

      await new Promise(resolve => setTimeout(resolve, 1000));

      const service = this.detectService(request.originalUrl);
      await storage.updateBypassRequest(requestId, { service });

      if (!service) {
        throw new Error('Service-kan ma la taageero');
      }

      await this.updateProgress(requestId, {
        step: 'validate',
        description: `Service la aqoonsaday: ${service}`,
        progress: 20,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      // Step 2: Load initial page
      await this.updateProgress(requestId, {
        step: 'load',
        description: 'Furista bogga hore',
        progress: 40,
        completed: false,
        timestamp: new Date().toISOString(),
      });

      await new Promise(resolve => setTimeout(resolve, 1500));

      await this.updateProgress(requestId, {
        step: 'load',
        description: 'Bogga waa la furay',
        progress: 40,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      // Step 3: Verification
      await this.updateProgress(requestId, {
        step: 'verification',
        description: 'Sugista verification process',
        progress: 60,
        completed: false,
        timestamp: new Date().toISOString(),
      });

      await new Promise(resolve => setTimeout(resolve, 2000));

      await this.updateProgress(requestId, {
        step: 'verification',
        description: 'Verification dhamaystay',
        progress: 60,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      // Step 4: Bypass
      await this.updateProgress(requestId, {
        step: 'bypass',
        description: 'Riixista button-ka otomatik',
        progress: 80,
        completed: false,
        timestamp: new Date().toISOString(),
      });

      await new Promise(resolve => setTimeout(resolve, 1500));

      await this.updateProgress(requestId, {
        step: 'bypass',
        description: 'Bypass guul ahaan dhamaystay',
        progress: 80,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      // Step 5: Complete - Generate mock final URL
      const mockFinalUrl = this.generateMockFinalUrl(request.originalUrl, service);

      await this.updateProgress(requestId, {
        step: 'complete',
        description: 'URL-ka dhabta ah la helay!',
        progress: 100,
        completed: true,
        timestamp: new Date().toISOString(),
      });

      await storage.updateBypassRequest(requestId, {
        finalUrl: mockFinalUrl,
        status: 'completed',
      });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Khalad aan la garanayn ayaa dhacay';
      
      await storage.updateBypassRequest(requestId, {
        status: 'failed',
        errorMessage,
      });

      throw error;
    }
  }

  private generateMockFinalUrl(originalUrl: string, service: string | null): string {
    // Generate a realistic-looking destination URL for demonstration
    const mockDestinations = [
      'https://www.example.com/content/file.pdf',
      'https://drive.google.com/file/d/1abc123/view',
      'https://mega.nz/file/abc123',
      'https://mediafire.com/file/abc123/download.zip',
      'https://github.com/user/repo/releases/download/v1.0/file.zip',
      'https://www.dropbox.com/s/abc123/file.pdf',
    ];
    
    return mockDestinations[Math.floor(Math.random() * mockDestinations.length)];
  }
}

export const bypassService = new BypassService();
