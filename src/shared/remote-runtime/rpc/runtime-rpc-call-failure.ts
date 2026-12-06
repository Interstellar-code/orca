import { RemoteRuntimeClientError } from '../remote-runtime-client-error'
import { RuntimeRpcCallQueueOverloadError } from './runtime-rpc-call-queue'
import type { RuntimeRpcFailure } from './runtime-rpc-envelope'

export function runtimeEnvironmentCallFailure(
  runtimeId: string | null,
  method: string,
  error: unknown
): RuntimeRpcFailure | null {
  if (
    !(error instanceof RemoteRuntimeClientError) &&
    !(error instanceof RuntimeRpcCallQueueOverloadError)
  ) {
    return null
  }
  return {
    id: method,
    ok: false,
    error: { code: error.code, message: error.message },
    _meta: { runtimeId }
  }
}
