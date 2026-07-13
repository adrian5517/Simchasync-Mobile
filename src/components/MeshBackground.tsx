import { View, StyleSheet, Dimensions } from "react-native";
import type { PropsWithChildren } from "react";
import { meshGradient } from "@/theme/tokens";

const { width, height } = Dimensions.get("window");
const BLOB_SIZE = Math.max(width, height) * 0.9;

/**
 * Fakes a mesh-gradient look with plain Views (large, softly-colored,
 * semi-transparent circles positioned off-canvas) instead of a native
 * gradient library — no native module required, so it works on any build
 * without a rebuild.
 */
export function MeshBackground({ children }: PropsWithChildren) {
  return (
    <View style={{ flex: 1, backgroundColor: meshGradient.base }}>
      <View
        style={[
          styles.blob,
          {
            backgroundColor: meshGradient.blobBlue,
            top: -BLOB_SIZE * 0.35,
            left: -BLOB_SIZE * 0.3,
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          {
            backgroundColor: meshGradient.blobAmber,
            bottom: -BLOB_SIZE * 0.4,
            right: -BLOB_SIZE * 0.3,
          },
        ]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: "absolute",
    width: BLOB_SIZE,
    height: BLOB_SIZE,
    borderRadius: BLOB_SIZE / 2,
  },
});
