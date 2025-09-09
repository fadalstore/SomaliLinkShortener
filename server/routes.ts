import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { bypassService } from "./services/bypass-service";
import { insertBypassRequestSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Create bypass request
  app.post("/api/bypass", async (req, res) => {
    try {
      const validatedData = insertBypassRequestSchema.parse(req.body);
      const bypassRequest = await storage.createBypassRequest(validatedData);
      
      // Start bypass process asynchronously
      bypassService.bypassUrl(bypassRequest.id).catch(error => {
        console.error('Bypass error:', error);
        // Update the request with error status
        storage.updateBypassRequest(bypassRequest.id, {
          status: 'failed',
          errorMessage: error.message || 'Unknown error occurred'
        }).catch(console.error);
      });
      
      res.json(bypassRequest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          message: "Xogta la geliyay ma sax ahan", 
          errors: error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message
          }))
        });
      } else {
        res.status(500).json({ message: "Server khalad" });
      }
    }
  });

  // Get bypass request status
  app.get("/api/bypass/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const bypassRequest = await storage.getBypassRequest(id);
      
      if (!bypassRequest) {
        res.status(404).json({ message: "Bypass request la helin" });
        return;
      }
      
      res.json(bypassRequest);
    } catch (error) {
      res.status(500).json({ message: "Server khalad" });
    }
  });

  // Delete bypass request
  app.delete("/api/bypass/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteBypassRequest(id);
      
      if (!deleted) {
        res.status(404).json({ message: "Bypass request la helin" });
        return;
      }
      
      res.json({ message: "Bypass request waa la tirtiray" });
    } catch (error) {
      res.status(500).json({ message: "Server khalad" });
    }
  });

  // Get recent bypass requests
  app.get("/api/bypass", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const requests = await storage.getRecentBypassRequests(limit);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Server khalad" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
