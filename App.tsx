
import React, { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ActivityIndicator
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";

const API_URL = "https://my-ai-api.t-karthik2994.workers.dev";

const C = {
  bg: "#090B12",
  card: "#141927",
  border: "#252D40",
  text: "#F5F7FF",
  muted: "#929BB1",
  purple: "#9475FF"
};

const MODELS = [
  {
    id: "openai",
    name: "ChatGPT",
    company: "OpenAI",
    color: "#75D9B2",
    icon: "✳"
  },
  {
    id: "gemini",
    name: "Gemini",
    company: "Google",
    color: "#8AB4FF",
    icon: "✦"
  }
] as const;

type Model = typeof MODELS[number];

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  modelName?: string;
};

export default function App() {
  const [model, setModel] = useState<Model>(MODELS[0]);
  const [picker, setPicker] = useState(false);
  const [screen, setScreen] = useState("Home");
  const [chatOpen, setChatOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const startChat = () => {
    setMessages([]);
    setPrompt("");
    setChatOpen(true);
    setScreen("Home");
  };

  const addAssistantMessage = (text: string) => {
    setMessages(old => [
      ...old,
      {
        id: Date.now() + "a",
        role: "assistant",
        text,
        modelName: model.name
      }
    ]);
  };

  const sendMessage = async () => {
    const value = prompt.trim();

    if (!value || isLoading) return;

    setMessages(old => [
      ...old,
      {
        id: Date.now() + "u",
        role: "user",
        text: value
      }
    ]);

    setHistory(old => [value, ...old]);
    setPrompt("");
    setIsLoading(true);

    try {
      const provider =
        model.id === "gemini" ? "gemini" : "chatgpt";

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: value,
          provider
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI request failed");
      }

      addAssistantMessage(data.answer || "No answer received.");

    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Please try again.";

      addAssistantMessage("Connection error: " + errorMessage);

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {chatOpen ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.chatHeader}>
            <Pressable onPress={() => setChatOpen(false)}>
              <Ionicons
                name="arrow-back"
                size={24}
                color="#FFFFFF"
              />
            </Pressable>

            <Pressable
              style={styles.modelSelector}
              onPress={() => setPicker(true)}
            >
              <Text style={{ color: model.color, fontSize: 19 }}>
                {model.icon}
              </Text>

              <Text style={styles.modelName}>
                {model.name}
              </Text>

              <Ionicons
                name="chevron-down"
                size={16}
                color={C.muted}
              />
            </Pressable>
          </View>

          {messages.length === 0 ? (
            <View style={styles.welcome}>
              <Ionicons
                name="sparkles"
                size={35}
                color={C.purple}
              />

              <Text style={styles.welcomeTitle}>
                What can I help with?
              </Text>

              <Text style={styles.subtitle}>
                Your personal AI workspace. Choose ChatGPT
                or Gemini and start chatting.
              </Text>

              {[
                "Write something for me",
                "Explain a difficult topic",
                "Help me build an app"
              ].map(item => (
                <Pressable
                  key={item}
                  style={styles.suggestion}
                  onPress={() => setPrompt(item)}
                >
                  <Text style={styles.suggestionText}>
                    {item}
                  </Text>

                  <Ionicons
                    name="arrow-up-outline"
                    color={C.muted}
                    size={18}
                  />
                </Pressable>
              ))}
            </View>
          ) : (
            <ScrollView
              style={styles.messages}
              contentContainerStyle={{ paddingBottom: 20 }}
            >
              {messages.map(message => (
                <View
                  key={message.id}
                  style={[
                    styles.message,
                    message.role === "user"
                      ? styles.userMessage
                      : styles.aiMessage
                  ]}
                >
                  <Text style={styles.messageLabel}>
                    {message.role === "user"
                      ? "YOU"
                      : (message.modelName || model.name).toUpperCase()}
                  </Text>

                  <Text style={styles.messageText}>
                    {message.text}
                  </Text>
                </View>
              ))}

              {isLoading && (
                <View style={styles.loadingBox}>
                  <ActivityIndicator
                    color={C.purple}
                    size="small"
                  />
                  <Text style={styles.loadingText}>
                    {model.name} is thinking...
                  </Text>
                </View>
              )}
            </ScrollView>
          )}

          <View style={styles.composerArea}>
            <View style={styles.composer}>
              <TextInput
                value={prompt}
                onChangeText={setPrompt}
                placeholder="Message MY AI..."
                placeholderTextColor={C.muted}
                multiline
                editable={!isLoading}
                style={styles.input}
              />

              <Pressable
                style={[
                  styles.sendButton,
                  isLoading && { opacity: 0.5 }
                ]}
                onPress={sendMessage}
                disabled={isLoading}
              >
                <Ionicons
                  name="arrow-up"
                  color="#FFFFFF"
                  size={21}
                />
              </Pressable>
            </View>

            <Text style={styles.disclaimer}>
              {isLoading
                ? "MY AI · Thinking..."
                : `MY AI · Powered by ${model.name}`}
            </Text>
          </View>
        </KeyboardAvoidingView>
      ) : (
        <>
          <View style={styles.header}>
            <View style={styles.brandIcon}>
              <Ionicons
                name="sparkles"
                size={21}
                color="#FFFFFF"
              />
            </View>

            <Text style={styles.brand}>
              MY<Text style={{ color: C.purple }}> AI</Text>
            </Text>

            <View style={{ flex: 1 }} />

            <Pressable
              style={styles.roundButton}
              onPress={startChat}
            >
              <Ionicons
                name="create-outline"
                size={22}
                color="#FFFFFF"
              />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.page}>
            {screen === "Home" && (
              <>
                <Text style={styles.greeting}>
                  YOUR PERSONAL AI
                </Text>

                <Text style={styles.title}>
                  One space.{"\n"}Two powerful AIs.
                </Text>

                <Text style={styles.subtitle}>
                  Welcome to your personal AI workspace.
                </Text>

                <View style={styles.mainCard}>
                  <Text style={styles.cardLabel}>
                    CURRENT ASSISTANT
                  </Text>

                  <Text style={styles.cardTitle}>
                    {model.name}
                  </Text>

                  <Text style={styles.cardSubtitle}>
                    {model.company}
                  </Text>

                  <Pressable
                    style={styles.primaryButton}
                    onPress={startChat}
                  >
                    <Text style={styles.primaryButtonText}>
                      Start chatting
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      color="#FFFFFF"
                      size={18}
                    />
                  </Pressable>
                </View>

                <Text style={styles.sectionTitle}>
                  Your AI assistants
                </Text>

                {MODELS.map(item => (
                  <Pressable
                    key={item.id}
                    style={styles.agentCard}
                    onPress={() => {
                      setModel(item);
                      startChat();
                    }}
                  >
                    <Text
                      style={{
                        color: item.color,
                        fontSize: 26
                      }}
                    >
                      {item.icon}
                    </Text>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.agentName}>
                        {item.name}
                      </Text>

                      <Text style={styles.agentCompany}>
                        {item.company}
                      </Text>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      color={C.muted}
                      size={19}
                    />
                  </Pressable>
                ))}
              </>
            )}

            {screen === "History" && (
              <>
                <Text style={styles.title}>
                  Chat history
                </Text>

                {history.length === 0 ? (
                  <Text style={styles.subtitle}>
                    No conversations yet.
                  </Text>
                ) : (
                  history.map((item, index) => (
                    <View
                      key={index}
                      style={styles.agentCard}
                    >
                      <Ionicons
                        name="chatbubble-outline"
                        color={C.purple}
                        size={22}
                      />

                      <Text style={styles.agentName}>
                        {item}
                      </Text>
                    </View>
                  ))
                )}
              </>
            )}

            {screen === "Agents" && (
              <>
                <Text style={styles.title}>
                  AI assistants
                </Text>

                <Text style={styles.subtitle}>
                  Choose your AI assistant.
                </Text>

                {MODELS.map(item => (
                  <Pressable
                    key={item.id}
                    style={styles.agentCard}
                    onPress={() => {
                      setModel(item);
                      startChat();
                    }}
                  >
                    <Text
                      style={{
                        color: item.color,
                        fontSize: 25
                      }}
                    >
                      {item.icon}
                    </Text>

                    <Text style={[styles.agentName, { flex: 1 }]}>
                      {item.name}
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      color={C.muted}
                      size={18}
                    />
                  </Pressable>
                ))}
              </>
            )}

            {screen === "Profile" && (
              <>
                <Text style={styles.title}>
                  Your profile
                </Text>

                <View style={styles.mainCard}>
                  <Ionicons
                    name="person-circle-outline"
                    size={45}
                    color={C.purple}
                  />

                  <Text style={styles.cardTitle}>
                    MY AI User
                  </Text>

                  <Text style={styles.subtitle}>
                    Personal AI workspace
                  </Text>

                  <Text style={styles.cardSubtitle}>
                    2 AI assistants · Dark mode
                  </Text>
                </View>
              </>
            )}
          </ScrollView>

          <View style={styles.bottomNav}>
            {[
              { name: "Home", icon: "home-outline" },
              { name: "History", icon: "time-outline" },
              { name: "Agents", icon: "grid-outline" },
              { name: "Profile", icon: "person-outline" }
            ].map(item => (
              <Pressable
                key={item.name}
                style={styles.navItem}
                onPress={() => setScreen(item.name)}
              >
                <Ionicons
                  name={item.icon as any}
                  size={21}
                  color={
                    screen === item.name
                      ? C.purple
                      : C.muted
                  }
                />

                <Text
                  style={[
                    styles.navText,
                    screen === item.name && {
                      color: C.purple
                    }
                  ]}
                >
                  {item.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      <Modal
        visible={picker}
        transparent
        animationType="slide"
        onRequestClose={() => setPicker(false)}
      >
        <Pressable
          style={styles.modalBackground}
          onPress={() => setPicker(false)}
        >
          <Pressable
            style={styles.modalCard}
            onPress={() => {}}
          >
            <Text style={styles.sectionTitle}>
              Choose your AI
            </Text>

            {MODELS.map(item => (
              <Pressable
                key={item.id}
                style={styles.agentCard}
                onPress={() => {
                  setModel(item);
                  setPicker(false);
                }}
              >
                <Text
                  style={{
                    color: item.color,
                    fontSize: 25
                  }}
                >
                  {item.icon}
                </Text>

                <View style={{ flex: 1 }}>
                  <Text style={styles.agentName}>
                    {item.name}
                  </Text>

                  <Text style={styles.agentCompany}>
                    {item.company}
                  </Text>
                </View>

                {model.id === item.id && (
                  <Ionicons
                    name="checkmark-circle"
                    color={C.purple}
                    size={22}
                  />
                )}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16
  },
  brandIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: C.purple,
    alignItems: "center",
    justifyContent: "center"
  },
  brand: {
    color: C.text,
    fontSize: 23,
    fontWeight: "900",
    marginLeft: 10
  },
  roundButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: C.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.border
  },
  page: {
    padding: 20,
    paddingBottom: 30
  },
  greeting: {
    color: C.purple,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    marginTop: 20
  },
  title: {
    color: C.text,
    fontSize: 34,
    fontWeight: "900",
    marginTop: 12,
    lineHeight: 42
  },
  subtitle: {
    color: C.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 9
  },
  mainCard: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 23,
    padding: 22,
    marginTop: 25
  },
  cardLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5
  },
  cardTitle: {
    color: C.text,
    fontSize: 25,
    fontWeight: "800",
    marginTop: 10
  },
  cardSubtitle: {
    color: C.muted,
    fontSize: 13,
    marginTop: 5
  },
  primaryButton: {
    backgroundColor: C.purple,
    padding: 15,
    borderRadius: 14,
    marginTop: 23,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 15
  },
  sectionTitle: {
    color: C.text,
    fontSize: 19,
    fontWeight: "800",
    marginTop: 27,
    marginBottom: 15
  },
  agentCard: {
    backgroundColor: C.card,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 17,
    padding: 16,
    marginBottom: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 14
  },
  agentName: {
    color: C.text,
    fontSize: 15,
    fontWeight: "700"
  },
  agentCompany: {
    color: C.muted,
    fontSize: 12,
    marginTop: 4
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: C.card,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 20 : 12
  },
  navItem: {
    alignItems: "center",
    gap: 5,
    minWidth: 65
  },
  navText: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "600"
  },
  chatHeader: {
    height: 65,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: C.border
  },
  modelSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: C.card,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 14
  },
  modelName: {
    color: C.text,
    fontSize: 15,
    fontWeight: "700"
  },
  welcome: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 23
  },
  welcomeTitle: {
    color: C.text,
    fontSize: 27,
    fontWeight: "900",
    marginTop: 15
  },
  suggestion: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    padding: 15,
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  suggestionText: {
    color: C.text,
    fontSize: 13
  },
  messages: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 15
  },
  
  message: {
    padding: 15,
    borderRadius: 16,
    marginBottom: 12,
    maxWidth: "90%",
  },
  userMessage: {
    backgroundColor: "#30264F",
    alignSelf: "flex-end",
  },
  aiMessage: {
    backgroundColor: C.card,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: C.border,
  },
  messageLabel: {
    color: C.purple,
    fontSize: 10,
    fontWeight: "800",
    marginBottom: 7,
  },
  messageText: {
    color: C.text,
    fontSize: 15,
    lineHeight: 23,
  },
  loadingBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 15,
  },
  loadingText: {
    color: C.muted,
    fontSize: 13,
  },
  composerArea: {
    paddingHorizontal: 13,
    paddingTop: 10,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  composer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    color: C.text,
    fontSize: 15,
    maxHeight: 110,
    paddingVertical: 13,
  },
  sendButton: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: C.purple,
    alignItems: "center",
    justifyContent: "center",
  },
  disclaimer: {
    color: C.muted,
    fontSize: 10,
    textAlign: "center",
    marginTop: 8,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: C.bg,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    paddingBottom: 35,
  },
});

  borderRadius: 14,
  marginVertical: 5,
},
    
