import { describe, expect, it } from 'vitest'
import { serializeRemoteRuntimeRpcRequest } from '../../../../shared/remote-runtime/remote-runtime-memory-limits'
import { runtimeEnvironmentCallFailure } from '../../../../shared/remote-runtime/rpc/runtime-rpc-call-failure'

describe('runtimeEnvironmentCallFailure', () => {
  it('keeps the invalid_argument code of a request the serializer refused as over the host cap', () => {
    let refusal: unknown
    try {
      serializeRemoteRuntimeRpcRequest({
        requestId: crypto.randomUUID(),
        deviceToken: 'dvt_token',
        method: 'dart.createTask',
        params: { description: 'x'.repeat(2 * 1024 * 1024) }
      })
    } catch (error) {
      refusal = error
    }
    expect(runtimeEnvironmentCallFailure('rt-1', 'dart.createTask', refusal)).toMatchObject({
      ok: false,
      error: { code: 'invalid_argument' },
      _meta: { runtimeId: 'rt-1' }
    })
  })
})
