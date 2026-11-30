import React, { useMemo, useState } from "react";
import {
  SafeAreaView, View, Text, TextInput, Pressable, ScrollView,
  StyleSheet, KeyboardAvoidingView, Platform, Modal, StatusBar
} from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";

type Model = { id: string; name: string; maker: string; color: string; mark: string };
type Message = { id: string; role: "user" | "assistant"; text: string };

const C = {
  bg: "#090B12", panel: "#111522", panel2: "#171D2D", line: "#252C40",
  text: "#F5F7FF", muted: "#929BB1", purple: "#9475FF", purple2: "#6D55D9",
  green: "#52D6A2", white: "#FFFFFF"
};
const MODELS: Model[] = [
  { id: "openai", name: "ChatGPT", maker: "OpenAI", color: "#75D9B2", mark: "✳" },
  { id: "claude", name: "Claude", maker: "Anthropic", color: "#E7A879", mark: "✴" },
  { id: "gemini", name: "Gemini", maker: "Google", color: "#8AB4FF", mark: "✦" }
];

function Brand({ small = false }: { small?: boolean }) {
  return <View style={styles.brandRow}>
    <View style={styles.brandIcon}><Ionicons name="sparkles" size={small ? 17 : 20} color="#FFF" /></View>
    <Text style={[styles.brandName, small && { fontSize: 17 }]}>NEXA<Text style={{ color: C.purple }}> AI</Text></Text>
  </View>;
}
function ModelBadge({ model }: { model: Model }) {
  return <View style={styles.modelBadge}>
    <Text style={{ color: model.color, fontSize: 17, marginRight: 7 }}>{model.mark}</Text>
    <Text style={styles.modelBadgeText}>{model.name}</Text>
    <Ionicons name="chevron-down" color={C.muted} size={15} style={{ marginLeft: 7 }} />
  </View>;
}

export default function App() {
  const [tab, setTab] = useState<"Home" | "History" | "Agents" | "Profile">("Home");
  const [screen, setScreen] = useState<"home" | "chat">("home");
  const [model, setModel] = useState(MODELS[0]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatTitle, setChatTitle] = useState("New conversation");

  const startChat = (seed?: string) => {
    setMessages([]);
    setChatTitle("New conversation");
    setPrompt(seed || "");
    setScreen("chat");
    setTab("Home");
  };
  const send = () => {
    const value = prompt.trim();
    if (!value) return;
    setMessages(prev => [
      ...prev,
      { id: `${Date.now()}-u`, role: "user", text: value },
      { id: `${Date.now()}-a`, role: "assistant", text: `Your ${model.name} connection will be enabled in Phase 2. This Phase 1 screen is a working UI prototype; no AI request has been sent yet.` }
    ]);
    setChatTitle(value.length > 34 ? value.slice(0, 34) + "…" : value);
    setPrompt("");
  };

  const content = useMemo(() => {
    if (screen === "chat") return (
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.chatHeader}>
          <Pressable onPress={() => setScreen("home")} style={styles.iconButton}><Ionicons name="arrow-back" size={21} color={C.text} /></Pressable>
          <Pressable onPress={() => setPickerOpen(true)}><ModelBadge model={model} /></Pressable>
          <Pressable onPress={() => startChat()} style={styles.iconButton}><Ionicons name="create-outline" size={21} color={C.text} /></Pressable>
        </View>
        {messages.length === 0 ? <View style={styles.chatEmpty}>
          <View style={styles.bigSpark}><Ionicons name="sparkles" color={C.purple} size={27} /></View>
          <Text style={styles.chatTitle}>What can I help with?</Text>
          <Text style={styles.subText}>You’re chatting with {model.name}. Choose a model above to switch assistants.</Text>
        </View> : <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.messageList}>
          {messages.map(m => <View key={m.id} style={[styles.message, m.role === "user" ? styles.userMessage : styles.aiMessage]}>
            <Text style={styles.messageRole}>{m.role === "user" ? "YOU" : model.name.toUpperCase()}</Text>
            <Text style={styles.messageText}>{m.text}</Text>
          </View>)}
        </ScrollView>}
        <View style={styles.composerWrap}>
          <View style={styles.composer}>
            <TextInput value={prompt} onChangeText={setPrompt} placeholder="Message NEXA AI…" placeholderTextColor={C.muted}
              multiline style={styles.composerInput} onSubmitEditing={send} />
            <View style={styles.composerBottom}>
              <Text style={styles.composerHint}>Phase 1 · Demo mode</Text>
              <Pressable onPress={send} style={[styles.sendButton, !prompt.trim() && { opacity: 0.45 }]}>
                <Ionicons name="arrow-up" size={20} color="#FFF" />
              </Pressable>
            </View>
          </View>
          <Text style={styles.disclaimer}>AI responses will be enabled after connecting provider APIs.</Text>
        </View>
      </KeyboardAvoidingView>
    );

    if (tab === "History") return <View style={styles.page}>
      <Text style={styles.pageTitle}>Your history</Text>
      <Text style={styles.subText}>Your conversations will appear here when chat storage is added.</Text>
      <View style={styles.emptyCard}><Ionicons name="time-outline" size={28} color={C.muted} /><Text style={styles.cardTitle}>No conversations yet</Text><Text style={styles.subText}>Start a chat and your history will grow here.</Text></View>
      <Pressable style={styles.primaryButton} onPress={() => startChat()}><Text style={styles.primaryButtonText}>Start a conversation</Text></Pressable>
    </View>;

    if (tab === "Agents") return <View style={styles.page}>
      <Text style={styles.pageTitle}>AI agents</Text><Text style={styles.subText}>Specialized assistants are coming in a later phase.</Text>
      {[
        ["search", "Research agent", "Find information and summarize sources"],
        ["code-slash", "Coding agent", "Plan, write and explain code"],
        ["create-outline", "Writing agent", "Draft emails, posts and documents"],
        ["briefcase-outline", "Study agent", "Break down topics and create study plans"]
      ].map(([ic, title, desc]) => <View key={title} style={styles.agentCard}>
        <View style={styles.agentIcon}><Ionicons name={ic as any} size={22} color={C.purple} /></View>
        <View style={{ flex: 1 }}><Text style={styles.cardTitle}>{title}</Text><Text style={styles.subText}>{desc}</Text></View>
        <Text style={styles.soon}>SOON</Text>
      </View>)}
    </View>;

    if (tab === "Profile") return <View style={styles.page}>
      <Text style={styles.pageTitle}>Profile</Text>
      <View style={styles.profileCard}><View style={styles.avatar}><Ionicons name="person" color="#FFF" size={25} /></View><View><Text style={styles.cardTitle}>Guest account</Text><Text style={styles.subText}>Sign-in will be added in Phase 2.</Text></View></View>
      {["Account & security", "Usage and plans", "App preferences", "Help and feedback"].map((x, i) => <View key={x} style={styles.settingsRow}><Ionicons name={["shield-checkmark-outline", "card-outline", "options-outline", "help-circle-outline"][i] as any} size={20} color={C.muted} /><Text style={styles.settingsText}>{x}</Text><Ionicons name="chevron-forward" color={C.muted} size={17} /></View>)}
    </View>;

    return <ScrollView style={styles.page} contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <View style={styles.homeTop}><View><Text style={styles.eyebrow}>YOUR AI WORKSPACE</Text><Text style={styles.greeting}>Think bigger.</Text><Text style={styles.greeting2}>Create with AI.</Text></View><View style={styles.avatarSmall}><Ionicons name="person-outline" color={C.text} size={19} /></View></View>
      <View style={styles.heroCard}>
        <View style={styles.heroGlow} />
        <View style={styles.heroLabel}><Ionicons name="sparkles" color="#D9CEFF" size={14} /><Text style={styles.heroLabelText}>ONE APP. EVERY AI.</Text></View>
        <Text style={styles.heroTitle}>Your ideas,{"\n"}meet intelligence.</Text>
        <Text style={styles.heroDesc}>Switch between leading AI models in one beautiful workspace.</Text>
        <Pressable onPress={() => startChat()} style={styles.heroButton}><Text style={styles.heroButtonText}>Start chatting</Text><Ionicons name="arrow-forward" color="#FFF" size={17} /></Pressable>
      </View>
      <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Choose your AI</Text><Text style={styles.sectionLink}>3 models</Text></View>
      {MODELS.map(m => <Pressable key={m.id} onPress={() => { setModel(m); startChat(); }} style={styles.modelCard}>
        <View style={[styles.modelIcon, { borderColor: m.color + "55" }]}><Text style={{ color: m.color, fontSize: 23 }}>{m.mark}</Text></View>
        <View style={{ flex: 1 }}><Text style={styles.cardTitle}>{m.name}</Text><Text style={styles.subText}>{m.maker} · API connection coming in Phase 2</Text></View>
        <Ionicons name="arrow-up-right" size={19} color={C.muted} />
      </Pressable>)}
      <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Quick start</Text></View>
      <View style={styles.quickGrid}>
        {[
          ["document-text-outline", "Write something", "Help me write a professional email"],
          ["code-slash-outline", "Build with code", "Explain how to build a mobile app"],
          ["bulb-outline", "Brainstorm ideas", "Give me 10 creative business ideas"],
          ["book-outline", "Learn a topic", "Teach me the basics of artificial intelligence"]
        ].map(([ic, title, seed]) => <Pressable key={title} onPress={() => startChat(seed)} style={styles.quickCard}>
          <Ionicons name={ic as any} size={20} color={C.purple} /><Text style={styles.quickTitle}>{title}</Text><Text style={styles.quickArrow}>Start →</Text>
        </Pressable>)}
      </View>
      <Text style={styles.footerNote}>NEXA AI · Phase 1 prototype</Text>
    </ScrollView>;
  }, [screen, tab, model, messages, prompt]);

  return <SafeAreaView style={styles.safe}>
    <ExpoStatusBar style="light" />
    {screen === "home" && <View style={styles.topBar}><Brand small /><Pressable onPress={() => setTab("Profile")} style={styles.proButton}><Ionicons name="sparkles" color="#D9CEFF" size={13} /><Text style={styles.proText}>PRO</Text></Pressable></View>}
    <View style={{ flex: 1 }}>{content}</View>
    {screen === "home" && <View style={styles.tabBar}>
      {([
        ["Home", "home-outline"], ["History", "time-outline"], ["Agents", "flash-outline"], ["Profile", "person-outline"]
      ] as const).map(([name, icon]) => <Pressable key={name} onPress={() => setTab(name)} style={styles.tabItem}>
        <Ionicons name={icon as any} size={21} color={tab === name ? C.purple : C.muted} />
        <Text style={[styles.tabLabel, tab === name && { color: C.purple }]}>{name}</Text>
      </Pressable>)}
    </View>}
    <Modal visible={pickerOpen} transparent animationType="fade" onRequestClose={() => setPickerOpen(false)}>
      <Pressable style={styles.modalBackdrop} onPress={() => setPickerOpen(false)}>
        <Pressable style={styles.pickerSheet} onPress={() => {}}>
          <View style={styles.sheetHandle} /><Text style={styles.pickerTitle}>Switch AI model</Text>
          <Text style={styles.subText}>Choose which assistant powers this conversation.</Text>
          {MODELS.map(m => <Pressable key={m.id} onPress={() => { setModel(m); setPickerOpen(false); }} style={styles.pickerRow}>
            <View style={[styles.modelIcon, { borderColor: m.color + "55" }]}><Text style={{ color: m.color, fontSize: 22 }}>{m.mark}</Text></View>
            <View style={{ flex: 1 }}><Text style={styles.cardTitle}>{m.name}</Text><Text style={styles.subText}>{m.maker}</Text></View>
            {model.id === m.id && <Ionicons name="checkmark-circle" color={C.purple} size={22} />}
          </Pressable>)}
          <Pressable onPress={() => setPickerOpen(false)} style={styles.cancelButton}><Text style={styles.cancelText}>Cancel</Text></Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg, paddingTop: Platform.OS === "android" ? 4 : 0 },
  topBar: { height: 58, paddingHorizontal: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: "#171C2A" },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 9 },
  brandIcon: { width: 31, height: 31, borderRadius: 10, backgroundColor: C.purple2, alignItems: "center", justifyContent: "center" },
  brandName: { color: C.text, fontSize: 19, fontWeight: "800", letterSpacing: 0.4 },
  proButton: { flexDirection: "row", gap: 5, alignItems: "center", paddingHorizontal: 11, paddingVertical: 7, borderRadius: 20, backgroundColor: "#211C37", borderWidth: 1, borderColor: "#44366F" },
  proText: { color: "#D9CEFF", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  page: { flex: 1, paddingHorizontal: 20, paddingTop: 23 },
  homeTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  eyebrow: { color: C.purple, fontSize: 10, fontWeight: "800", letterSpacing: 1.8, marginBottom: 7 },
  greeting: { color: C.text, fontSize: 29, fontWeight: "800", letterSpacing: -0.8 },
  greeting2: { color: C.muted, fontSize: 26, fontWeight: "600", letterSpacing: -0.8 },
  avatarSmall: { width: 39, height: 39, borderRadius: 20, backgroundColor: C.panel2, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  heroCard: { backgroundColor: "#211A3B", borderRadius: 24, padding: 21, overflow: "hidden", borderWidth: 1, borderColor: "#3B3064", marginBottom: 27 },
  heroGlow: { position: "absolute", width: 190, height: 190, borderRadius: 100, backgroundColor: "#7052CF", opacity: 0.18, right: -65, top: -80 },
  heroLabel: { flexDirection: "row", alignItems: "center", gap: 7, marginBottom: 16 },
  heroLabelText: { color: "#D9CEFF", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  heroTitle: { color: "#FFF", fontSize: 31, lineHeight: 36, fontWeight: "800", letterSpacing: -0.8 },
  heroDesc: { color: "#C0B9D8", fontSize: 13, lineHeight: 20, marginTop: 10, maxWidth: 270 },
  heroButton: { marginTop: 19, alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 13, backgroundColor: C.purple2, borderRadius: 13, paddingHorizontal: 16, paddingVertical: 12 },
  heroButtonText: { color: "#FFF", fontWeight: "700", fontSize: 13 },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  sectionTitle: { color: C.text, fontSize: 17, fontWeight: "750" },
  sectionLink: { color: C.muted, fontSize: 12 },
  modelCard: { flexDirection: "row", alignItems: "center", padding: 13, borderRadius: 16, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, marginBottom: 9, gap: 12 },
  modelIcon: { width: 43, height: 43, borderRadius: 14, backgroundColor: C.panel2, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  cardTitle: { color: C.text, fontSize: 14, fontWeight: "700", marginBottom: 4 },
  subText: { color: C.muted, fontSize: 11, lineHeight: 17 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quickCard: { width: "48%", minHeight: 100, flexGrow: 1, backgroundColor: C.panel, borderColor: C.line, borderWidth: 1, borderRadius: 16, padding: 13, gap: 9 },
  quickTitle: { color: C.text, fontSize: 12, fontWeight: "700" },
  quickArrow: { color: C.purple, fontSize: 11 },
  footerNote: { color: "#5E667A", fontSize: 10, textAlign: "center", marginTop: 22, marginBottom: 8 },
  tabBar: { height: 66, flexDirection: "row", justifyContent: "space-around", alignItems: "center", backgroundColor: "#0D111C", borderTopWidth: 1, borderTopColor: C.line, paddingBottom: Platform.OS === "ios" ? 5 : 2 },
  tabItem: { alignItems: "center", justifyContent: "center", gap: 4, minWidth: 55 },
  tabLabel: { color: C.muted, fontSize: 10, fontWeight: "600" },
  chatHeader: { height: 58, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: C.line },
  iconButton: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.panel, alignItems: "center", justifyContent: "center" },
  modelBadge: { flexDirection: "row", alignItems: "center", backgroundColor: C.panel2, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 9, borderWidth: 1, borderColor: C.line },
  modelBadgeText: { color: C.text, fontSize: 12, fontWeight: "700" },
  chatEmpty: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32, paddingBottom: 50 },
  bigSpark: { width: 58, height: 58, borderRadius: 20, backgroundColor: "#211A3B", borderWidth: 1, borderColor: "#493B79", alignItems: "center", justifyContent: "center", marginBottom: 20 },
  chatTitle: { color: C.text, fontSize: 24, fontWeight: "800", marginBottom: 9, textAlign: "center" },
  messageList: { padding: 18, gap: 13 },
  message: { borderRadius: 16, padding: 14, maxWidth: "92%" },
  userMessage: { alignSelf: "flex-end", backgroundColor: "#292047", borderWidth: 1, borderColor: "#493B79" },
  aiMessage: { alignSelf: "flex-start", backgroundColor: C.panel, borderWidth: 1, borderColor: C.line },
  messageRole: { color: C.purple, fontSize: 9, fontWeight: "800", letterSpacing: 1, marginBottom: 7 },
  messageText: { color: C.text, fontSize: 13, lineHeight: 20 },
  composerWrap: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 10 },
  composer: { backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 19, padding: 12 },
  composerInput: { minHeight: 45, maxHeight: 110, color: C.text, fontSize: 14, paddingTop: 8, textAlignVertical: "top" },
  composerBottom: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 7 },
  composerHint: { color: C.muted, fontSize: 10 },
  sendButton: { width: 35, height: 35, borderRadius: 12, backgroundColor: C.purple2, alignItems: "center", justifyContent: "center" },
  disclaimer: { color: "#626B80", textAlign: "center", fontSize: 9, marginTop: 8 },
  pageTitle: { color: C.text, fontSize: 27, fontWeight: "800", marginBottom: 8 },
  emptyCard: { marginTop: 25, backgroundColor: C.panel, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 25, alignItems: "center", gap: 9 },
  primaryButton: { marginTop: 17, backgroundColor: C.purple2, padding: 15, borderRadius: 14, alignItems: "center" },
  primaryButtonText: { color: "#FFF", fontWeight: "700" },
  agentCard: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.panel, borderColor: C.line, borderWidth: 1, padding: 13, borderRadius: 16, marginTop: 10 },
  agentIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: "#211A3B", alignItems: "center", justifyContent: "center" },
  soon: { color: C.purple, fontSize: 9, fontWeight: "800", letterSpacing: 0.8 },
  profileCard: { flexDirection: "row", alignItems: "center", gap: 13, padding: 16, backgroundColor: C.panel, borderRadius: 17, borderWidth: 1, borderColor: C.line, marginTop: 15, marginBottom: 16 },
  avatar: { width: 47, height: 47, borderRadius: 16, backgroundColor: C.purple2, alignItems: "center", justifyContent: "center" },
  settingsRow: { flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 17, borderBottomWidth: 1, borderBottomColor: C.line },
  settingsText: { flex: 1, color: C.text, fontSize: 13, fontWeight: "600" },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.68)", justifyContent: "flex-end" },
  pickerSheet: { backgroundColor: "#111522", borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 22, paddingBottom: 30, borderWidth: 1, borderColor: C.line },
  sheetHandle: { width: 40, height: 4, backgroundColor: "#41485A", borderRadius: 3, alignSelf: "center", marginBottom: 20 },
  pickerTitle: { color: C.text, fontSize: 20, fontWeight: "800", marginBottom: 5 },
  pickerRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.line },
  cancelButton: { marginTop: 17, padding: 14, borderRadius: 13, backgroundColor: C.panel2, alignItems: "center" },
  cancelText: { color: C.text, fontWeight: "700" }
});