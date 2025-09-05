#!/usr/bin/env tsx

import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { writeFileSync, mkdirSync } from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const API_BASE_URL = 'http://127.0.0.1:8000'
const OUTPUT_DIR = join(__dirname, '../src/types/generated')

// Create output directory
mkdirSync(OUTPUT_DIR, { recursive: true })

async function generateTypes() {
  try {
    console.log('🚀 Starting TypeScript type generation...')
    console.log(`📡 Fetching OpenAPI spec from ${API_BASE_URL}/openapi.json`)
    
    // Fetch OpenAPI spec
    const response = await fetch(`${API_BASE_URL}/openapi.json`)
    if (!response.ok) {
      throw new Error(`Failed to fetch OpenAPI spec: ${response.status}`)
    }
    
    const spec = await response.json()
    console.log('✅ OpenAPI spec fetched successfully')
    
    // Generate types based on the spec
    const types = generateTypeScriptTypes(spec)
    
    // Write types to file
    const typesFile = join(OUTPUT_DIR, 'api-types.ts')
    writeFileSync(typesFile, types, 'utf-8')
    
    console.log('✅ TypeScript types generated successfully!')
    console.log(`📁 Output file: ${typesFile}`)
    
  } catch (error) {
    console.error('❌ Failed to generate types:', error)
    process.exit(1)
  }
}

function generateTypeScriptTypes(spec: any): string {
  const { paths, components } = spec
  
  let types = `// Auto-generated TypeScript types from OpenAPI specification
// Generated on: ${new Date().toISOString()}
// Source: ${API_BASE_URL}/openapi.json

`

  // Generate schema types
  if (components?.schemas) {
    types += '// Schema Types\n'
    types += 'export namespace Schemas {\n'
    
    for (const [name, schema] of Object.entries(components.schemas)) {
      types += generateSchemaType(name, schema as any)
    }
    
    types += '}\n\n'
  }
  
  // Generate API client types
  types += '// API Client Types\n'
  types += 'export interface ApiClient {\n'
  
  for (const [path, methods] of Object.entries(paths)) {
    for (const [method, operation] of Object.entries(methods as any)) {
      if (method === 'parameters') continue
      
      const operationId = (operation as any).operationId || `${method}_${path.replace(/[^a-zA-Z0-9]/g, '_')}`
      types += `  ${operationId}(params?: any): Promise<any>\n`
    }
  }
  
  types += '}\n\n'
  
  // Generate request/response types
  types += '// Request/Response Types\n'
  types += 'export namespace Requests {\n'
  
  for (const [path, methods] of Object.entries(paths)) {
    for (const [method, operation] of Object.entries(methods as any)) {
      if (method === 'parameters') continue
      
      const operationId = (operation as any).operationId || `${method}_${path.replace(/[^a-zA-Z0-9]/g, '_')}`
      const requestBody = (operation as any).requestBody
      
      if (requestBody) {
        types += `  export interface ${capitalizeFirst(operationId)}Request {\n`
        if (requestBody.content?.['application/json']?.schema) {
          types += generateSchemaProperties(requestBody.content['application/json'].schema)
        }
        types += '  }\n\n'
      }
    }
  }
  
  types += '}\n\n'
  
  types += 'export namespace Responses {\n'
  
  for (const [path, methods] of Object.entries(paths)) {
    for (const [method, operation] of Object.entries(methods as any)) {
      if (method === 'parameters') continue
      
      const operationId = (operation as any).operationId || `${method}_${path.replace(/[^a-zA-Z0-9]/g, '_')}`
      const responses = (operation as any).responses
      
      if (responses?.['200']?.content?.['application/json']?.schema) {
        types += `  export interface ${capitalizeFirst(operationId)}Response {\n`
        types += generateSchemaProperties(responses['200'].content['application/json'].schema)
        types += '  }\n\n'
      }
    }
  }
  
  types += '}\n\n'
  
  // Export all types
  types += '// Export all types\n'
  types += 'export * from "./api-types"\n'
  
  return types
}

function generateSchemaType(name: string, schema: any): string {
  let type = `  export interface ${name} {\n`
  
  if (schema.properties) {
    type += generateSchemaProperties(schema)
  }
  
  type += '  }\n\n'
  return type
}

function generateSchemaProperties(schema: any): string {
  let properties = ''
  
  if (schema.properties) {
    for (const [propName, propSchema] of Object.entries(schema.properties)) {
      const required = schema.required?.includes(propName)
      const type = getTypeScriptType(propSchema as any)
      properties += `    ${propName}${required ? '' : '?'}: ${type}\n`
    }
  }
  
  return properties
}

function getTypeScriptType(schema: any): string {
  if (schema.type === 'string') {
    if (schema.enum) {
      return schema.enum.map((v: string) => `'${v}'`).join(' | ')
    }
    return 'string'
  }
  
  if (schema.type === 'number' || schema.type === 'integer') {
    return 'number'
  }
  
  if (schema.type === 'boolean') {
    return 'boolean'
  }
  
  if (schema.type === 'array') {
    const itemType = getTypeScriptType(schema.items)
    return `${itemType}[]`
  }
  
  if (schema.type === 'object') {
    if (schema.additionalProperties) {
      const valueType = getTypeScriptType(schema.additionalProperties)
      return `Record<string, ${valueType}>`
    }
    return 'Record<string, any>'
  }
  
  if (schema.$ref) {
    const refName = schema.$ref.split('/').pop()
    return `Schemas.${refName}`
  }
  
  return 'any'
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

generateTypes() 