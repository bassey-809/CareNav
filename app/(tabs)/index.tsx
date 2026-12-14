import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/constants/theme";
import { useAuth } from "@/contexts/AuthContext";

export default function HomeScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const name = user?.displayName || user?.email?.split("@")[0];

  return (
    <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top + 32 }]}>
      <View style={styles.wrap}>
        <Text style={styles.hello}>Hi {name}</Text>
        <Text style={styles.sub}>How are you feeling today?</Text>

        <Text style={styles.heading}>What you can do here</Text>

        <View style={styles.row}>
          <Text style={styles.rowTitle}>Check your symptoms</Text>
          <Text style={styles.rowText}>
            Tell us what you feel and get an idea of what it could be.
          </Text>
          <Text style={styles.soon}>Coming soon</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.rowTitle}>Find a hospital nearby</Text>
          <Text style={styles.rowText}>
            See hospitals and pharmacies close to where you are.
          </Text>
          <Text style={styles.soon}>Coming soon</Text>
        </View>

        <View style={styles.warning}>
          <Text style={styles.warningText}>
            If you have chest pain, trouble breathing or heavy bleeding, go to the
            nearest hospital or call 112 now.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: 24,
    backgroundColor: colors.bg,
  },
  wrap: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
  },
  hello: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
  },
  sub: {
    fontSize: 16,
    color: colors.muted,
    marginTop: 4,
  },
  heading: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.text,
    marginTop: 36,
    marginBottom: 4,
  },
  row: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  rowText: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 4,
    lineHeight: 20,
  },
  soon: {
    fontSize: 13,
    color: colors.green,
    marginTop: 8,
  },
  warning: {
    marginTop: 32,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: colors.red,
    backgroundColor: "#f3e4df",
  },
  warningText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
});
