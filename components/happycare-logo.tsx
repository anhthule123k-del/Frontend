import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, View } from "react-native";

// Logo HappyCare: vòng cung xanh + ống nghe.
// Muốn dùng file logo thật, thay nội dung component này bằng <Image source={require("...")} />.
export function HappyCareLogo({ size = 150 }: { size?: number }) {
  const ringWidth = Math.max(3, Math.round(size / 36));

  return (
    <View style={{ width: size, height: size }}>
      {/* Vòng cung xoay riêng để ống nghe không bị nghiêng theo */}
      <View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: ringWidth,
          },
        ]}
      />
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons
          name="stethoscope"
          size={size * 0.56}
          color="#4C8DFF"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    position: "absolute",
    borderColor: "#4C8DFF",
    borderRightColor: "#BBD6FF",
    borderBottomColor: "#8DB7FF",
    transform: [{ rotate: "-25deg" }],
  },
  iconWrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});
