import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ArcaService } from "./arcaService";

// Create a singleton instance of the ARCA service
const arcaService = new ArcaService();

const registerTools = (server: McpServer) => {
  // Get Points of Sale (Punto de Venta)
  server.registerTool(
    "arca_get_points_of_sale",
    {
      description: "Get available points of sale (Punto de Venta) for a CUIT",
      inputSchema: {
        cuit: z
          .string()
          .regex(/^\d{2}-\d{8}-\d{1}$/, "Invalid CUIT format. Use XX-XXXXXXXX-X")
          .describe("Tax identification number (CUIT)"),
        currentDir: z
          .string()
          .optional()
          .default("./")
          .describe("Directory for temporary files (certificates, WSDLs, etc.)")
      },
    },
    async ({ cuit, currentDir }) => {
      try {
        const result = await arcaService.getPointsOfSale(cuit, currentDir);
        
        return {
          content: [
            {
              type: "text",
              text: `Retrieved points of sale for CUIT ${cuit}`
            }
          ],
          structuredContent: result
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving points of sale: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // Get Invoice Types (Tipos de Comprobante)
  server.registerTool(
    "arca_get_invoice_types",
    {
      description: "Get available invoice types (Tipos de Comprobante) for a CUIT",
      inputSchema: {
        cuit: z
          .string()
          .regex(/^\d{2}-\d{8}-\d{1}$/, "Invalid CUIT format. Use XX-XXXXXXXX-X")
          .describe("Tax identification number (CUIT)"),
        currentDir: z
          .string()
          .optional()
          .default("./")
          .describe("Directory for temporary files (certificates, WSDLs, etc.)")
      },
    },
    async ({ cuit, currentDir }) => {
      try {
        const result = await arcaService.getInvoiceTypes(cuit, currentDir);
        
        return {
          content: [
            {
              type: "text",
              text: `Retrieved invoice types for CUIT ${cuit}`
            }
          ],
          structuredContent: result
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving invoice types: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // Get Concept Types (Tipos de Concepto)
  server.registerTool(
    "arca_get_concept_types",
    {
      description: "Get available concept types (Tipos de Concepto) for a CUIT",
      inputSchema: {
        cuit: z
          .string()
          .regex(/^\d{2}-\d{8}-\d{1}$/, "Invalid CUIT format. Use XX-XXXXXXXX-X")
          .describe("Tax identification number (CUIT)"),
        currentDir: z
          .string()
          .optional()
          .default("./")
          .describe("Directory for temporary files (certificates, WSDLs, etc.)")
      },
    },
    async ({ cuit, currentDir }) => {
      try {
        const result = await arcaService.getConceptTypes(cuit, currentDir);
        
        return {
          content: [
            {
              type: "text",
              text: `Retrieved concept types for CUIT ${cuit}`
            }
          ],
          structuredContent: result
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving concept types: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // Get Document Types (Tipos de Documento)
  server.registerTool(
    "arca_get_document_types",
    {
      description: "Get available document types (Tipos de Documento) for a CUIT",
      inputSchema: {
        cuit: z
          .string()
          .regex(/^\d{2}-\d{8}-\d{1}$/, "Invalid CUIT format. Use XX-XXXXXXXX-X")
          .describe("Tax identification number (CUIT)"),
        currentDir: z
          .string()
          .optional()
          .default("./")
          .describe("Directory for temporary files (certificates, WSDLs, etc.)")
      },
    },
    async ({ cuit, currentDir }) => {
      try {
        const result = await arcaService.getDocumentTypes(cuit, currentDir);
        
        return {
          content: [
            {
              type: "text",
              text: `Retrieved document types for CUIT ${cuit}`
            }
          ],
          structuredContent: result
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving document types: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // Get VAT Types (Tipos de IVA)
  server.registerTool(
    "arca_get_vat_types",
    {
      description: "Get available VAT types (Tipos de IVA) for a CUIT",
      inputSchema: {
        cuit: z
          .string()
          .regex(/^\d{2}-\d{8}-\d{1}$/, "Invalid CUIT format. Use XX-XXXXXXXX-X")
          .describe("Tax identification number (CUIT)"),
        currentDir: z
          .string()
          .optional()
          .default("./")
          .describe("Directory for temporary files (certificates, WSDLs, etc.)")
      },
    },
    async ({ cuit, currentDir }) => {
      try {
        const result = await arcaService.getVatTypes(cuit, currentDir);
        
        return {
          content: [
            {
              type: "text",
              text: `Retrieved VAT types for CUIT ${cuit}`
            }
          ],
          structuredContent: result
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving VAT types: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // Get Currency Types (Tipos de Moneda)
  server.registerTool(
    "arca_get_currency_types",
    {
      description: "Get available currency types (Tipos de Moneda) for a CUIT",
      inputSchema: {
        cuit: z
          .string()
          .regex(/^\d{2}-\d{8}-\d{1}$/, "Invalid CUIT format. Use XX-XXXXXXXX-X")
          .describe("Tax identification number (CUIT)"),
        currentDir: z
          .string()
          .optional()
          .default("./")
          .describe("Directory for temporary files (certificates, WSDLs, etc.)")
      },
    },
    async ({ cuit, currentDir }) => {
      try {
        const result = await arcaService.getCurrencyTypes(cuit, currentDir);
        
        return {
          content: [
            {
              type: "text",
              text: `Retrieved currency types for CUIT ${cuit}`
            }
          ],
          structuredContent: result
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving currency types: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // Get Optional Types (Tipos Opcionales)
  server.registerTool(
    "arca_get_optional_types",
    {
      description: "Get available optional types (Tipos Opcionales) for a CUIT",
      inputSchema: {
        cuit: z
          .string()
          .regex(/^\d{2}-\d{8}-\d{1}$/, "Invalid CUIT format. Use XX-XXXXXXXX-X")
          .describe("Tax identification number (CUIT)"),
        currentDir: z
          .string()
          .optional()
          .default("./")
          .describe("Directory for temporary files (certificates, WSDLs, etc.)")
      },
    },
    async ({ cuit, currentDir }) => {
      try {
        const result = await arcaService.getOptionalTypes(cuit, currentDir);
        
        return {
          content: [
            {
              type: "text",
              text: `Retrieved optional types for CUIT ${cuit}`
            }
          ],
          structuredContent: result
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving optional types: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // Get Tax Types (Tipos de Tributo)
  server.registerTool(
    "arca_get_tax_types",
    {
      description: "Get available tax types (Tipos de Tributo) for a CUIT",
      inputSchema: {
        cuit: z
          .string()
          .regex(/^\d{2}-\d{8}-\d{1}$/, "Invalid CUIT format. Use XX-XXXXXXXX-X")
          .describe("Tax identification number (CUIT)"),
        currentDir: z
          .string()
          .optional()
          .default("./")
          .describe("Directory for temporary files (certificates, WSDLs, etc.)")
      },
    },
    async ({ cuit, currentDir }) => {
      try {
        const result = await arcaService.getTaxTypes(cuit, currentDir);
        
        return {
          content: [
            {
              type: "text",
              text: `Retrieved tax types for CUIT ${cuit}`
            }
          ],
          structuredContent: result
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving tax types: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // Get Exchange Rate (Cotización)
  server.registerTool(
    "arca_get_exchange_rate",
    {
      description: "Get exchange rate for a specific currency and date",
      inputSchema: {
        cuit: z
          .string()
          .regex(/^\d{2}-\d{8}-\d{1}$/, "Invalid CUIT format. Use XX-XXXXXXXX-X")
          .describe("Tax identification number (CUIT)"),
        currentDir: z
          .string()
          .optional()
          .default("./")
          .describe("Directory for temporary files (certificates, WSDLs, etc.)"),
        monId: z
          .string()
          .optional()
          .default("DOL")
          .describe("Currency ID (DOL for USD, etc.)"),
        currentDate: z
          .string()
          .optional()
          .describe("Date for exchange rate (YYYYMMDD format, defaults to today)")
      },
    },
    async ({ cuit, currentDir, monId, currentDate }) => {
      try {
        const result = await arcaService.getExchangeRate(cuit, currentDir, monId, currentDate);
        
        return {
          content: [
            {
              type: "text",
              text: `Retrieved exchange rate for CUIT ${cuit}, currency ${monId}`
            }
          ],
          structuredContent: result
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving exchange rate: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // Get Last Authorized Comprobante
  server.registerTool(
    "arca_get_last_authorized",
    {
      description: "Get the last authorized comprobante for a CUIT",
      inputSchema: {
        cuit: z
          .string()
          .regex(/^\d{2}-\d{8}-\d{1}$/, "Invalid CUIT format. Use XX-XXXXXXXX-X")
          .describe("Tax identification number (CUIT)"),
        currentDir: z
          .string()
          .optional()
          .default("./")
          .describe("Directory for temporary files (certificates, WSDLs, etc.)")
      },
    },
    async ({ cuit, currentDir }) => {
      try {
        const result = await arcaService.getLastAuthorized(cuit, currentDir);
        
        return {
          content: [
            {
              type: "text",
              text: `Retrieved last authorized comprobante for CUIT ${cuit}`
            }
          ],
          structuredContent: result
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error retrieving last authorized comprobante: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // Consult Comprobante
  server.registerTool(
    "arca_consult_invoice",
    {
      description: "Consult the status of a specific comprobante",
      inputSchema: {
        cuit: z
          .string()
          .regex(/^\d{2}-\d{8}-\d{1}$/, "Invalid CUIT format. Use XX-XXXXXXXX-X")
          .describe("Tax identification number (CUIT)"),
        currentDir: z
          .string()
          .optional()
          .default("./")
          .describe("Directory for temporary files (certificates, WSDLs, etc.)")
      },
    },
    async ({ cuit, currentDir }) => {
      try {
        const result = await arcaService.consultInvoice(cuit, currentDir);
        
        return {
          content: [
            {
              type: "text",
              text: `Consulted invoice for CUIT ${cuit}`
            }
          ],
          structuredContent: result
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error consulting invoice: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );

  // Request Authorization (CAE)
  server.registerTool(
    "arca_request_authorization",
    {
      description: "Request authorization (CAE) for one or more invoices",
      inputSchema: {
        cuit: z
          .string()
          .regex(/^\d{2}-\d{8}-\d{1}$/, "Invalid CUIT format. Use XX-XXXXXXXX-X")
          .describe("Tax identification number (CUIT)"),
        currentDir: z
          .string()
          .optional()
          .default("./")
          .describe("Directory for temporary files (certificates, WSDLs, etc.)"),
        options: z
          .object({
            // FECAEREQ structure according to AFIP WS_FE specification
            // This is a simplified version - in reality this would be more complex
            FeCabReq: z.object({
              CantReg: z.number().int().positive().describe("Number of invoices to process"),
              PtoVta: z.number().int().positive().describe("Point of sale number"),
              CbteTipo: z.number().int().positive().describe("Invoice type code")
            }).describe("Header information for the request"),
            FeDetReq: z
              .array(
                z.object({
                  Concepto: z.number().int().describe("Concept type"),
                  DocTipo: z.number().int().describe("Document type"),
                  DocNro: z.string().describe("Document number"),
                  CbteDesde: z.number().int().positive().describe("Invoice number from"),
                  CbteHasta: z.number().int().positive().describe("Invoice number to"),
                  CbteFch: z.string().regex(/^\d{8}$/).describe("Invoice date (YYYYMMDD)"),
                  ImpTotal: z.number().describe("Total amount"),
                  ImpTotConc: z.number().optional().describe("Non-taxable amount"),
                  ImpNeto: z.number().describe("Net amount"),
                  ImpOpEx: z.number().optional().describe("Exempt amount"),
                  ImpIVA: z.number().optional().describe("VAT amount"),
                  ImpTrib: z.number().optional().describe("Other taxes amount"),
                  MonId: z.string().optional().default("PES").describe("Currency ID"),
                  MonCotiz: z.number().optional().default(1.0).describe("Currency quotation")
                })
              )
              .describe("Details of invoices to authorize")
          })
          .describe("Authorization request details")
      },
    },
    async ({ cuit, currentDir, options }) => {
      try {
        const result = await arcaService.requestAuthorization(cuit, currentDir, options);
        
        return {
          content: [
            {
              type: "text",
              text: `Requested authorization for CUIT ${cuit}`
            }
          ],
          structuredContent: result
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text",
              text: `Error requesting authorization: ${error.message}`
            }
          ],
          isError: true
        };
      }
    }
  );
};

export { registerTools };