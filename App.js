import React, { useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Clipboard from "expo-clipboard";

export default function App() {
  const [nome, setNome] = useState("");
  const [senha, setSenha] = useState("");
  const [busca, setBusca] = useState("");
  const [redes, setRedes] = useState([]);

  useEffect(() => {
    carregarRedes();
  }, []);

  async function carregarRedes() {
    const dados = await AsyncStorage.getItem("@wifi_vault");
    if (dados) {
      setRedes(JSON.parse(dados));
    }
  }

  async function salvarRede() {
    if (!nome || !senha) {
      Alert.alert("Erro", "Preencha todos os campos.");
      return;
    }

    const novaRede = {
      id: Date.now().toString(),
      nome,
      senha,
      mostrar: false,
      favorito: false,
    };

    const listaAtualizada = [novaRede, ...redes];

    setRedes(listaAtualizada);

    await AsyncStorage.setItem("@wifi_vault", JSON.stringify(listaAtualizada));

    setNome("");
    setSenha("");
  }

  async function excluirRede(id) {
    Alert.alert("Excluir", "Deseja realmente excluir essa rede?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          const listaAtualizada = redes.filter((r) => r.id !== id);
          setRedes(listaAtualizada);

          await AsyncStorage.setItem(
            "@wifi_vault",
            JSON.stringify(listaAtualizada)
          );
        },
      },
    ]);
  }

  function mostrarSenha(id) {
    const listaAtualizada = redes.map((r) =>
      r.id === id ? { ...r, mostrar: !r.mostrar } : r
    );

    setRedes(listaAtualizada);
    AsyncStorage.setItem("@wifi_vault", JSON.stringify(listaAtualizada));
  }

  function favoritar(id) {
    const listaAtualizada = redes.map((r) =>
      r.id === id ? { ...r, favorito: !r.favorito } : r
    );

    setRedes(listaAtualizada);
    AsyncStorage.setItem("@wifi_vault", JSON.stringify(listaAtualizada));
  }

  async function copiarSenha(senha) {
    await Clipboard.setStringAsync(senha);
    Alert.alert("Sucesso", "Senha copiada!");
  }

  const redesFiltradas = redes
    .filter((rede) =>
      rede.nome.toLowerCase().includes(busca.toLowerCase())
    )
    .sort((a, b) => b.id - a.id);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>📶 WiFi Vault</Text>

      <TextInput
        placeholder="Pesquisar rede..."
        style={styles.input}
        value={busca}
        onChangeText={setBusca}
      />

      <TextInput
        placeholder="Nome da rede"
        style={styles.input}
        value={nome}
        onChangeText={setNome}
      />

      <TextInput
        placeholder="Senha"
        style={styles.input}
        value={senha}
        onChangeText={setSenha}
      />

      <TouchableOpacity style={styles.botao} onPress={salvarRede}>
        <Text style={styles.botaoTexto}>Salvar Rede</Text>
      </TouchableOpacity>

      {redesFiltradas.length === 0 ? (
        <Text style={styles.vazio}>Nenhuma rede salva ainda 😴</Text>
      ) : (
        <FlatList
          data={redesFiltradas}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.headerCard}>
                <Text style={styles.nome}>
                  {item.favorito ? "⭐ " : ""}{item.nome}
                </Text>

                <TouchableOpacity onPress={() => favoritar(item.id)}>
                  <Text style={{ fontSize: 18 }}>
                    {item.favorito ? "⭐" : "☆"}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.senha}>
                {item.mostrar ? item.senha : "••••••••"}
              </Text>

              <View style={styles.linha}>
                <TouchableOpacity
                  style={styles.botaoAcao}
                  onPress={() => mostrarSenha(item.id)}
                >
                  <Text>{item.mostrar ? "Ocultar" : "Mostrar"}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoAcao}
                  onPress={() => copiarSenha(item.senha)}
                >
                  <Text>Copiar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.botaoAcao}
                  onPress={() => excluirRede(item.id)}
                >
                  <Text>Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    marginTop: 40,
    backgroundColor: "#e0f2fe", // azul bem leve (limpo e confortável)
  },

  titulo: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#0f172a",
  },

  input: {
    borderWidth: 1,
    borderColor: "rgba(15, 23, 42, 0.1)",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    backgroundColor: "rgba(255,255,255,0.8)",
    color: "#0f172a",
  },

  botao: {
    backgroundColor: "#3b82f6",
    padding: 15,
    borderRadius: 14,
    marginBottom: 20,
  },

  botaoTexto: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },

  card: {
    backgroundColor: "rgba(255,255,255,0.7)", // efeito vidro
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.4)",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },

  nome: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0f172a",
  },

  senha: {
    marginTop: 6,
    marginBottom: 10,
    color: "#334155",
  },

  linha: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  botaoAcao: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
  },

  vazio: {
    textAlign: "center",
    marginTop: 50,
    color: "#64748b",
    fontSize: 16,
  },
});