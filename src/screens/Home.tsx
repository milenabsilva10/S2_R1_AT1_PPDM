import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  FlatList,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect } from "react";
import { Product, FilterType } from "../types/Product";
import { saveProduct, loadProduct } from "../services/storage";

export default function Home() {
  const [Product, setNewProduct] = useState<Product[]>([]);
  const [newTitle, setNewTitle] = useState<string>("");
  const [newAmount, setNewAmount] = useState<number | string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<FilterType>("todas");

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editTitle, setEditTitle] = useState<string>("");
  const [editAmount, setEditAmount] = useState<number | string>("");

  const totalCount = Product.length;
  const completedCount = Product.filter((t) => t.completed).length;
  const pendingCount = totalCount - completedCount;

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const savedProducts = await loadProduct();
      setNewProduct(savedProducts);
    } catch (error) {
      console.error("Erro ao encontrar produtos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateId = (Product: Product[]) => {
    const nextId =
      Product.length === 0
        ? 1
        : Math.max(...Product.map((Product) => Number(Product.id))) + 1;

    return String(nextId).padStart(3, "0");
  };

  const handleAddProduct = async () => {
    if (!newTitle.trim()) {
      Alert.alert("Atenção", "Digite uma descrição para a terefa.");
      return;
    }

    const newProduct: Product = {
      id: generateId(Product),
      title: newTitle.trim(),
      amount: Number(newAmount),
      completed: false,
      createdAt: new Date().toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setNewProduct([newProduct, ...Product]);
    await saveProduct([newProduct, ...Product]);
    setNewTitle("");
    setNewAmount("");
  };

  const handleOpenEditModal = (Product: Product) => {
    setEditingProduct(Product);
    setEditTitle(Product.title);
  };

  const handleSaveEdit = async () => {
    if (!editingProduct) return;
    if (!editTitle.trim()) {
      Alert.alert("Atenção", "O campo não pode ser vazio!");
    }

    const updateList = Product.map((Product) =>
      Product.id === editingProduct.id
        ? {
            ...Product,
            title: editTitle.trim(),
            amount: Number(editAmount),
          }
        : Product,
    );

    console.log(updateList)

    setNewProduct(updateList);
    (setEditingProduct(null), setEditTitle(""));
    setEditAmount("");
    await saveProduct(updateList);
  };

  const handleDeleteProductWeb = async (id: string) => {
    const confirmed = window.confirm(
      "Tem certeza de que deseja excluir este Produto?",
    );

    if (confirmed) {
      const updatedList = Product.filter((Product) => Product.id !== id);
      setNewProduct(updatedList);
      // Atualiza os dados persistidos no AsyncStorage
      await saveProduct(updatedList);
    }
  };

  const handleToggleProduct = async (id: string) => {
    const updatedList = Product.map((Product) =>
      Product.id === id
        ? { ...Product, completed: !Product.completed }
        : Product,
    );

    setNewProduct(updatedList);
  };

  const filteredProducts = Product.filter((Product) => {
    if (filter === "pendentes") return !Product.completed;
    if (filter === "comprados") return Product.completed;
    return true;
  });
  1;

  return (
    <SafeAreaView>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Lista de Compras</Text>
        <Text style={styles.headerSubtitle}>
          Adicione os Produtos que irá comprar
        </Text>

        <View style={styles.statsRow}>
          <View style={styles.statBadge}>
            <Text style={styles.statNumber}>{totalCount}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={[styles.statBadge, styles.statBadgePending]}>
            <Text style={[styles.statNumber, styles.statNumberPending]}>
              {pendingCount}
            </Text>
            <Text style={styles.statLabel}>Pendentes</Text>
          </View>
          <View style={[styles.statBadge, styles.statBadgeCompleted]}>
            <Text style={[styles.statNumber, styles.statNumberCompleted]}>
              {completedCount}
            </Text>
            <Text style={styles.statLabel}>Comprados</Text>
          </View>
        </View>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Digite os Produtos da sua compra..."
          placeholderTextColor="#94a3b8"
          value={newTitle}
          onChangeText={setNewTitle}
          onSubmitEditing={handleAddProduct}
          returnKeyType="done"
        />
        <TextInput
          style={styles.input}
          placeholder="Digite a quantidade de produtos..."
          placeholderTextColor="#94A3B8"
          value={String(newAmount)}
          onChangeText={(v) => {
            const valorConvertido = Number(v) || " ";

            setNewAmount(valorConvertido);
          }}
          onSubmitEditing={handleAddProduct}
          returnKeyType="done"
        />
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddProduct}
          activeOpacity={0.8}
        >
          <Text style={styles.textAddButton}>+ Adicionar</Text>
        </TouchableOpacity>
      </View>

      {/* Botões de Filtro */}
      <View style={styles.filterContainer}>
        {(["todas", "pendentes", "comprados"] as FilterType[]).map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterTab,
              filter === type && styles.filterTabActive,
            ]}
            onPress={() => setFilter(type)}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === type && styles.filterTabTextActive,
              ]}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Carregando Produtos...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={[styles.card, item.completed && styles.cardCompleted]}>
              <TouchableOpacity
                style={[
                  styles.checkbox,
                  item.completed && styles.checkboxChecked,
                ]}
                onPress={() => handleToggleProduct(item.id)}
                activeOpacity={0.7}
              >
                {item.completed && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>

              <View style={styles.textContainer}>
                <Text
                  style={[
                    styles.title,
                    item.completed && styles.titleCompleted,
                  ]}
                  numberOfLines={2}
                >
                  {item.title}
                </Text>
                <Text
                  style={[
                    styles.title,
                    item.completed && styles.titleCompleted,
                  ]}
                  numberOfLines={2}
                >
                  {item.amount}
                </Text>
                <Text style={styles.dateText}>Criada em: {item.createdAt}</Text>
              </View>

              <View style={styles.actionsContainer}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.editButton]}
                  activeOpacity={0.7}
                  onPress={() => handleOpenEditModal(item)}
                >
                  <Text style={styles.editButtonText}>Editar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  activeOpacity={0.7}
                  onPress={() => handleDeleteProductWeb(item.id)}
                >
                  <Text style={styles.deleteButtonText}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>Nenhum Produto encontrado</Text>
            </View>
          }
        />
      )}

      <Modal
        visible={editingProduct !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingProduct(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Editar Produto</Text>
            <TextInput
              style={styles.modalInput}
              value={editTitle}
              onChangeText={setEditTitle}
              placeholder="Novo título..."
              autoFocus
            />
            <TextInput
              style={styles.modalInput}
              value={String(editAmount)}
              onChangeText={(v) => {
                const valorConvertido = Number(v) || " ";

                setEditAmount(valorConvertido);
              }}
              placeholder="Nova"
              autoFocus
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelModalButton]}
                onPress={() => setEditingProduct(null)}
              >
                <Text style={styles.cancelModalText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.saveModalButton]}
                onPress={handleSaveEdit}
              >
                <Text style={styles.saveModalText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#c644eaff",
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 18,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ffff",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#fff",
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  statBadge: {
    flex: 1,
    backgroundColor: "rgba(128, 17, 176, 0.94)",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  statBadgePending: {
    backgroundColor: "rgba(128, 17, 176, 0.94)",
  },
  statBadgeCompleted: {
    backgroundColor: "rgba(128, 17, 176, 0.94)",
  },
  statNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  statNumberPending: {
    color: "#f4f4f4ff",
  },
  statNumberCompleted: {
    color: "#fff",
  },
  statLabel: {
    fontSize: 11,
    color: "#F8FAFC",
    marginTop: 2,
  },

  inputContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#1e293b",
    borderWidth: 1,
    borderColor: "#fff",
  },
  addButton: {
    backgroundColor: "rgba(128, 17, 176, 0.94)",
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: "center",
    alignContent: "center",
  },
  textAddButton: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
  },
  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 14,
    gap: 8,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
  },
  filterTabActive: {
    backgroundColor: "rgba(128, 17, 176, 0.94)",
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
  filterTabTextActive: {
    color: "#FFFFFF",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: "rgba(128, 17, 176, 0.94)",
  },
  cardCompleted: {
    backgroundColor: "#F8FAFC",
    borderLeftColor: "#8207caff",
    opacity: 0.85,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "rgba(128, 17, 176, 0.94)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: "#8207caff",
    borderColor: "#8207caff",
  },
  checkmark: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 14,
  },
  textContainer: {
    flex: 1,
    paddingRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1E293B",
    marginBottom: 4,
  },
  titleCompleted: {
    textDecorationLine: "line-through",
    color: "#94A3B8",
  },
  dateText: {
    fontSize: 11,
    color: "#94a3b8",
  },
  listContent: {
    padding: 16,
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#475569",
  },
  actionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  editButton: {
    backgroundColor: "#fff",
  },
  editButtonText: {
    color: "#4f46e5",
    fontSize: 12,
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#fff",
  },
  deleteButtonText: {
    color: "#EF4444",
    fontSize: 12,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 14,
  },
  modalInput: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: "#1E293B",
    marginBottom: 18,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  cancelModalButton: {
    backgroundColor: "#F1F5F9",
  },
  cancelModalText: {
    color: "#64748B",
    fontWeight: "600",
  },
  saveModalButton: {
    backgroundColor: "rgba(128, 17, 176, 0.94)",
  },
  saveModalText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
