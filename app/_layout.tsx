import type { ReactElement } from "react";
import { Suspense, useEffect } from "react";
import { Text, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ProgressShell } from "@/state/progress-shell";
import { registerProofPathServiceWorker } from "@/ui/register-service-worker";
import { SessionProvider } from "@/ui/session-goal";
import { colors } from "@/ui/theme";

export default function RootLayout(): ReactElement {
  useEffect(() => {
    registerProofPathServiceWorker();
  }, []);

  return (
    <>
      <Suspense fallback={<LoadingState />}>
        <ProgressShell>
          <SafeAreaProvider>
            <SessionProvider>
              <Stack
                screenOptions={{
                  contentStyle: { backgroundColor: colors.background },
                  animation: "none",
                  headerShown: false
                }}
              />
            </SessionProvider>
          </SafeAreaProvider>
        </ProgressShell>
      </Suspense>
      <StatusBar style="dark" />
    </>
  );
}

function LoadingState(): ReactElement {
  return (
    <View style={{ alignItems: "center", backgroundColor: colors.background, flex: 1, justifyContent: "center" }}>
      <Text style={{ color: colors.text, fontSize: 16, fontWeight: "800" }}>Loading ProofPath</Text>
    </View>
  );
}
