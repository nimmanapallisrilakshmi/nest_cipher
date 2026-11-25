import React from 'react';
import { Platform, View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppNavigator } from './src/navigation/AppNavigator';
import { Toast } from './src/components/common';

export default function App() {
  if (Platform.OS === 'web') {
    const initialHash = typeof window !== 'undefined' ? window.location.hash : '';
    const iframeRef = React.useRef<HTMLIFrameElement>(null);

    React.useEffect(() => {
      const handleHashChange = () => {
        if (iframeRef.current && iframeRef.current.contentWindow) {
          try {
            if (iframeRef.current.contentWindow.location.hash !== window.location.hash) {
              iframeRef.current.contentWindow.location.hash = window.location.hash;
            }
            iframeRef.current.contentWindow.postMessage({
              type: 'PARENT_HASH_CHANGE',
              hash: window.location.hash
            }, '*');
          } catch {}
        }
      };

      const handleMessage = (e: MessageEvent) => {
        if (e.data && e.data.type === 'VAULT_HASH_CHANGE' && typeof e.data.hash === 'string') {
          if (window.location.hash !== e.data.hash) {
            window.location.hash = e.data.hash;
          }
        }
      };

      window.addEventListener('hashchange', handleHashChange);
      window.addEventListener('message', handleMessage);
      return () => {
        window.removeEventListener('hashchange', handleHashChange);
        window.removeEventListener('message', handleMessage);
      };
    }, []);

    const [cacheKey] = React.useState(() => Date.now());

    return (
      <iframe
        ref={iframeRef as any}
        src={`/vault.html?_t=${cacheKey}${initialHash || '#/signin'}`}
        style={{
          width: '100vw',
          height: '100vh',
          border: 'none',
          margin: 0,
          padding: 0,
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999,
        } as any}
        title="Secure Image Vault"
      />
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppNavigator />
      <Toast />
    </SafeAreaProvider>
  );
}
