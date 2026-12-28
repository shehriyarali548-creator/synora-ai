import React, { useState } from "react";
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";

const API = process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000";

function InfinityLogo() {
  return <Text style={styles.infinity}>∞</Text>;
}

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    const value = prompt.trim();
    if (!value || busy) return;
    const next = [...messages, { role: "user", content: value }];
    setMessages(next); setPrompt(""); setBusy(true); setError("");
    try {
      const response = await fetch(`${API}/api/chat`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return <SafeAreaView style={styles.safe}>
    <StatusBar style="light"/>
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.header}>
        <View><Text style={styles.brand}>SYNORA <Text style={{color:"#a66bff"}}>AI</Text></Text><Text style={styles.sub}>Think Beyond. Create Without Limits.</Text></View>
        <TouchableOpacity style={styles.newButton} onPress={() => {setMessages([]);setError("");}}><Text style={styles.newText}>＋ New</Text></TouchableOpacity>
      </View>
      {messages.length === 0 ? <View style={styles.hero}>
        <InfinityLogo/>
        <Text style={styles.title}>Meet SYNORA</Text>
        <Text style={styles.subtitle}>What would you like to explore today?</Text>
        <View style={styles.prompts}>
          {["Explain something simply","Help me write or create","Help me solve a problem"].map((s) => <TouchableOpacity key={s} style={styles.promptCard} onPress={() => setPrompt(s)}><Text style={styles.promptText}>{s}  →</Text></TouchableOpacity>)}
        </View>
      </View> : <ScrollView style={styles.messages} contentContainerStyle={{paddingBottom:20}}>
        {messages.map((m,i) => <View key={i} style={[styles.bubble,m.role==="user"?styles.userBubble:styles.aiBubble]}><Text style={styles.role}>{m.role==="user"?"YOU":"SYNORA"}</Text><Text style={styles.messageText}>{m.content}</Text></View>)}
        {busy && <ActivityIndicator color="#a66bff" style={{margin:15}}/>}
      </ScrollView>}
      {!!error && <Text style={styles.error}>{error}</Text>}
      <View style={styles.composer}>
        <TextInput value={prompt} onChangeText={setPrompt} placeholder="Ask SYNORA anything..." placeholderTextColor="#77758c" multiline style={styles.input}/>
        <TouchableOpacity onPress={send} disabled={busy || !prompt.trim()} style={[styles.send,busy||!prompt.trim()?{opacity:.4}:null]}><Text style={styles.sendText}>➤</Text></TouchableOpacity>
      </View>
      <Text style={styles.foot}>Powered by SYNORA AI</Text>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
 safe:{flex:1,backgroundColor:"#080912"},container:{flex:1,paddingHorizontal:18,paddingTop:12},
 header:{height:58,flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderBottomWidth:1,borderBottomColor:"#28223f"},
 brand:{fontSize:20,fontWeight:"800",letterSpacing:1.4,color:"#fff"},sub:{fontSize:9,color:"#9692ad",marginTop:2},
 newButton:{borderWidth:1,borderColor:"#6642a7",borderRadius:12,paddingHorizontal:13,paddingVertical:8},newText:{color:"#d9c8ff",fontWeight:"600"},
 hero:{flex:1,alignItems:"center",justifyContent:"center",paddingBottom:25},infinity:{fontSize:112,color:"#9c62ff",textShadowColor:"#426dff",textShadowRadius:22,lineHeight:125},
 title:{fontSize:30,color:"#fff",fontWeight:"700",letterSpacing:1},subtitle:{color:"#aaa6c0",fontSize:13,marginTop:10,marginBottom:26},
 prompts:{width:"100%",gap:9},promptCard:{backgroundColor:"#141426",borderWidth:1,borderColor:"#30264e",padding:15,borderRadius:13},promptText:{color:"#ddd5f4",fontSize:13},
 messages:{flex:1,marginTop:14},bubble:{padding:14,borderRadius:14,marginVertical:7,borderWidth:1},userBubble:{backgroundColor:"#21183b",borderColor:"#56368d",marginLeft:30},aiBubble:{backgroundColor:"#121323",borderColor:"#30284b",marginRight:20},
 role:{fontSize:10,color:"#b18aff",fontWeight:"800",marginBottom:7},messageText:{color:"#f4f1ff",fontSize:14,lineHeight:21},
 composer:{flexDirection:"row",alignItems:"center",backgroundColor:"#151526",borderWidth:1,borderColor:"#8553d8",borderRadius:17,padding:8,marginTop:8},
 input:{flex:1,color:"#fff",maxHeight:110,paddingHorizontal:9,paddingVertical:8,fontSize:14},send:{width:42,height:42,borderRadius:13,backgroundColor:"#8546ed",alignItems:"center",justifyContent:"center"},sendText:{fontSize:20,color:"#fff"},
 foot:{color:"#77738d",fontSize:10,textAlign:"center",paddingVertical:12},error:{color:"#ff9292",fontSize:11,padding:5}
});
