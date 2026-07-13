import { View, StyleSheet, Dimensions } from "react-native";
import type { PropsWithChildren } from "react";
import { classic } from "@/theme/tokens";

const { width, height } = Dimensions.get("window");
const BLOB_SIZE = Math.max(width, height) * 0.95;

/**
 * Deep navy backdrop with soft lighter-navy and gold blobs — same plain-View
 * technique as MeshBackground (no native gradient module, no rebuild), tuned
 * to the classic navy/gold auth theme.
 */
export function ClassicBackground({ children }: PropsWithChildren) {
  return (
    <View style={{ flex: 1, backgroundColor: classic.navyDeep }}>
      <View
        style={[
          styles.blob,
          {
            backgroundColor: classic.navyBlob,
            top: -BLOB_SIZE * 0.45,
            right: -BLOB_SIZE * 0.35,
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          {
            backgroundColor: classic.goldBlob,
            bottom: -BLOB_SIZE * 0.5,
            left: -BLOB_SIZE * 0.35,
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
