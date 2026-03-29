/**
 * Agent Veramo : {@link https://veramo.io/docs | Veramo docs} — `createAgent` + plugins modulaires.
 * Stores mémoire : à remplacer par des plugins persistants (PostgreSQL, etc.) pour la prod.
 */
import { createAgent } from '@veramo/core'
import { CredentialProviderJWT } from '@veramo/credential-jwt'
import { CredentialPlugin } from '@veramo/credential-w3c'
import { DIDManager, MemoryDIDStore } from '@veramo/did-manager'
import { WebDIDProvider } from '@veramo/did-provider-web'
import { DIDResolverPlugin } from '@veramo/did-resolver'
import { KeyManager, MemoryKeyStore, MemoryPrivateKeyStore } from '@veramo/key-manager'
import { KeyManagementSystem } from '@veramo/kms-local'
import { getResolver } from 'web-did-resolver'

export function createVeramoAgent() {
  return createAgent({
    plugins: [
      new KeyManager({
        store: new MemoryKeyStore(),
        kms: {
          local: new KeyManagementSystem(new MemoryPrivateKeyStore()),
        },
      }),
      new DIDManager({
        providers: {
          'did:web': new WebDIDProvider({ defaultKms: 'local' }),
        },
        store: new MemoryDIDStore(),
        defaultProvider: 'did:web',
      }),
      new DIDResolverPlugin({
        ...getResolver(),
      }),
      new CredentialPlugin([new CredentialProviderJWT()]),
    ],
  })
}

let agentSingleton: ReturnType<typeof createVeramoAgent> | undefined

export function getVeramoAgent() {
  if (!agentSingleton) {
    agentSingleton = createVeramoAgent()
  }
  return agentSingleton
}
