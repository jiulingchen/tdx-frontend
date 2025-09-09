import http from '../../api/http'

export const toolboxApi = {
  // Docs & toolbox endpoints if available
  getDocsRoot() {
    return http.get(`/docs`)
  },
  health() {
    return http.get(`/health`)
  }
}

export type ToolboxApi = typeof toolboxApi 