import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/constants/theme";
import { useAuth } from "@/contexts/AuthContext";
import { logout } from "@/lib/auth";

export default function AccountScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const created = user?.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString()
    : "";

  return (
    <View style={[styles.page, { paddingTop: insets.top + 32 }]}>
      <View style={styles.wrap}>
        <Text style={styles.title}>Account</Text>

        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{user?.email}</Text>

        {created ? (
          <>
            <Text style={styles.label}>Member since</Text>
            <Text style={styles.value}>{created}</Text>
          </>
        ) : null}

        <Pressable
          style={({ pressed }) => [styles.btn, pressed && { opacity: 0.7 }]}
          onPress={logout}
        >
          <Text style={styles.btnText}>Log out</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    padding: 24,
    backgroundColor: colors.bg,
  },
  wrap: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 16,
  },
  value: {
    fontSize: 16,
    color: colors.text,
    marginTop: 2,
  },
  btn: {
    marginTop: 36,
    borderWidth: 1,
    borderColor: colors.red,
    borderRadius: 4,
    paddingVertical: 12,
    alignItems: "center",
  },
  btnText: {
    color: colors.red,
    fontSize: 15,
    fontWeight: "600",
  },
});
