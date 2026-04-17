import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ||
    `${request.nextUrl.origin}/api`;

  const openApiSpec = {
    openapi: "3.0.0",
    info: {
      title: "HS编码管理API",
      description: "HS编码数据库增删查改API，供其他程序使用",
      version: "1.0.0",
      contact: {
        name: "API支持",
        url: request.nextUrl.origin
      }
    },
    servers: [
      {
        url: baseUrl,
        description: "API服务器"
      }
    ],
    paths: {
      "/hscodes": {
        get: {
          summary: "获取HS编码列表",
          description: "获取所有HS编码记录，支持分页和搜索",
          parameters: [
            {
              name: "page",
              in: "query",
              description: "页码",
              required: false,
              schema: { type: "integer", default: 1, minimum: 1 }
            },
            {
              name: "limit",
              in: "query",
              description: "每页记录数",
              required: false,
              schema: { type: "integer", default: 20, minimum: 1, maximum: 100 }
            },
            {
              name: "search",
              in: "query",
              description: "搜索关键词（HS编码、英文品名、中文备注）",
              required: false,
              schema: { type: "string" }
            }
          ],
          responses: {
            "200": {
              description: "成功",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: {
                        type: "array",
                        items: {
                          $ref: "#/components/schemas/HSCode"
                        }
                      },
                      total: { type: "integer" },
                      page: { type: "integer" },
                      limit: { type: "integer" },
                      totalPages: { type: "integer" }
                    }
                  }
                }
              }
            }
          }
        },
        post: {
          summary: "创建HS编码记录",
          description: "创建新的HS编码记录",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/HSCodeCreate"
                }
              }
            }
          },
          responses: {
            "201": {
              description: "创建成功",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/HSCode"
                  }
                }
              }
            },
            "400": {
              description: "验证失败"
            }
          }
        }
      },
      "/hscodes/{id}": {
        get: {
          summary: "获取单个HS编码记录",
          description: "根据ID获取单个HS编码记录",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "HS编码记录ID",
              schema: { type: "integer" }
            }
          ],
          responses: {
            "200": {
              description: "成功",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/HSCode"
                  }
                }
              }
            },
            "404": {
              description: "记录不存在"
            }
          }
        },
        put: {
          summary: "更新HS编码记录",
          description: "根据ID更新HS编码记录",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "HS编码记录ID",
              schema: { type: "integer" }
            }
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/HSCodeUpdate"
                }
              }
            }
          },
          responses: {
            "200": {
              description: "更新成功",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/HSCode"
                  }
                }
              }
            },
            "404": {
              description: "记录不存在"
            }
          }
        },
        delete: {
          summary: "删除HS编码记录",
          description: "根据ID删除HS编码记录",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "HS编码记录ID",
              schema: { type: "integer" }
            }
          ],
          responses: {
            "200": {
              description: "删除成功",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string" }
                    }
                  }
                }
              }
            },
            "404": {
              description: "记录不存在"
            }
          }
        }
      },
      "/hscodes/import": {
        post: {
          summary: "导入TSV数据",
          description: "上传TSV文件导入HS编码数据",
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  properties: {
                    file: {
                      type: "string",
                      format: "binary",
                      description: "TSV文件"
                    },
                    clearExisting: {
                      type: "boolean",
                      description: "是否清空现有数据",
                      default: false
                    }
                  }
                }
              }
            }
          },
          responses: {
            "200": {
              description: "导入成功",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      imported: { type: "integer" },
                      skipped: { type: "integer" },
                      errors: { type: "array", items: { type: "string" } },
                      message: { type: "string" }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "/health": {
        get: {
          summary: "健康检查",
          description: "检查API和数据库状态",
          responses: {
            "200": {
              description: "服务正常",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      status: { type: "string" },
                      timestamp: { type: "string" },
                      service: { type: "string" },
                      version: { type: "string" },
                      database: { type: "string" },
                      environment: { type: "string" }
                    }
                  }
                }
              }
            },
            "503": {
              description: "服务不可用（数据库连接失败）"
            }
          }
        }
      }
    },
    components: {
      schemas: {
        HSCode: {
          type: "object",
          properties: {
            id: { type: "integer" },
            serial_number: { type: "integer" },
            hs_code: { type: "string" },
            english_name: { type: "string" },
            chinese_notes: { type: "string" },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" }
          }
        },
        HSCodeCreate: {
          type: "object",
          required: ["serial_number", "hs_code", "english_name"],
          properties: {
            serial_number: { type: "integer", minimum: 1 },
            hs_code: { type: "string", minLength: 1, maxLength: 20 },
            english_name: { type: "string", minLength: 1, maxLength: 255 },
            chinese_notes: { type: "string", maxLength: 500 }
          }
        },
        HSCodeUpdate: {
          type: "object",
          properties: {
            serial_number: { type: "integer", minimum: 1 },
            hs_code: { type: "string", minLength: 1, maxLength: 20 },
            english_name: { type: "string", minLength: 1, maxLength: 255 },
            chinese_notes: { type: "string", maxLength: 500 }
          }
        }
      }
    }
  };

  // 根据Accept头返回不同格式
  const accept = request.headers.get('accept') || '';

  if (accept.includes('text/html')) {
    // 返回HTML界面
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>HS编码管理API文档</title>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui.css">
          <style>
            body { margin: 0; padding: 0; }
            #swagger-ui { padding: 20px; }
          </style>
        </head>
        <body>
          <div id="swagger-ui"></div>
          <script src="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui-bundle.js"></script>
          <script>
            window.onload = function() {
              const spec = ${JSON.stringify(openApiSpec, null, 2)};
              window.ui = SwaggerUIBundle({
                spec: spec,
                dom_id: '#swagger-ui',
                presets: [
                  SwaggerUIBundle.presets.apis,
                  SwaggerUIStandalonePreset
                ],
                layout: "StandaloneLayout"
              });
            };
          </script>
          <script src="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui-standalone-preset.js"></script>
        </body>
      </html>
    `;

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  }

  // 默认返回JSON
  return NextResponse.json(openApiSpec);
}