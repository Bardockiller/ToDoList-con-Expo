import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, TextInput, View, FlatList, Pressable, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [tarea, setTarea] = useState('');
  const [tareas, setTareas] = useState([]);
  const [editandoId, setEditandoId] = useState(null);
  const [textoEditado, setTextoEditado] = useState('');

  const cargarTareas = async () => {
    try {
      const tareasGuardadas = await AsyncStorage.getItem('Tareas');
      if (tareasGuardadas) {
        setTareas(JSON.parse(tareasGuardadas));
      }
    } catch (error) {
      console.error('Error al cargar las tareas:', error);
    }
  };

  useEffect(() => {
    cargarTareas();
  }, []);

  const guardarTareas = async (nuevasTareas) => {
    try {
      await AsyncStorage.setItem('Tareas', JSON.stringify(nuevasTareas));
    } catch (error) {
      console.error('Error al guardar las tareas:', error);
    }
  };

  const agregarTarea = () => {
    if (tarea.trim() === '') return;
    const nuevasTareas = [...tareas, { id: Date.now().toString(), texto: tarea, completed: false }];
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas);
    setTarea('');
  };

  const iniciarEdicion = (id, texto) => {
    setEditandoId(id);
    setTextoEditado(texto);
  };

  const guardarEdicion = (id) => {
    const nuevasTareas = tareas.map(t =>
      t.id === id ? { ...t, texto: textoEditado } : t
    );
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas);
    setEditandoId(null);
    setTextoEditado('');
  };

  const toggleTareaCompletada = (id) => {
    const nuevasTareas = tareas.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas);
  };

  const eliminarTarea = (id) => {
    const nuevasTareas = tareas.filter(t => t.id !== id);
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas);
  };

  const eliminarTareasCompletadas = () => {
    const nuevasTareas = tareas.filter(t => !t.completed);
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Text style={styles.title}>Mi Lista de Tareas</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.textInput}
            placeholder="¿Qué quieres hacer?"
            value={tarea}
            onChangeText={setTarea}
            placeholderTextColor="#b0b0b0"
          />
          <Pressable style={styles.addButton} onPress={agregarTarea}>
            <Text style={styles.addButtonText}>+</Text>
          </Pressable>
        </View>
        <FlatList
          data={tareas}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={[styles.taskItemRow, item.completed && styles.taskItemCompleted]}>
              <Pressable onPress={() => toggleTareaCompletada(item.id)}>
                <Text style={[styles.checkIcon, item.completed && styles.checkIconCompleted]}>
                  {item.completed ? '✔️' : '○'}
                </Text>
              </Pressable>
              {editandoId === item.id ? (
                <TextInput
                  style={[styles.taskText, styles.editInput]}
                  value={textoEditado}
                  onChangeText={setTextoEditado}
                  onSubmitEditing={() => guardarEdicion(item.id)}
                  autoFocus
                />
              ) : (
                <Text
                  style={[styles.taskText, item.completed && styles.completedText]}
                  onPress={() => toggleTareaCompletada(item.id)}
                  numberOfLines={2}
                >
                  {item.texto}
                </Text>
              )}
              <View style={styles.taskActions}>
                <Pressable style={styles.iconButton} onPress={() => iniciarEdicion(item.id, item.texto)}>
                  <Text style={styles.iconButtonText}>✏️</Text>
                </Pressable>
                <Pressable style={styles.iconButton} onPress={() => eliminarTarea(item.id)}>
                  <Text style={styles.iconButtonText}>🗑️</Text>
                </Pressable>
              </View>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No hay tareas.</Text>}
          contentContainerStyle={styles.flatListContent}
          style={styles.flatList}
        />
        <View style={styles.bottomBar}>
          <Pressable style={styles.deleteAllButton} onPress={eliminarTareasCompletadas}>
            <Text style={styles.deleteAllButtonText}>Borrar tareas completadas</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#e9ecf5',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    backgroundColor: '#e9ecf5',
    justifyContent: 'flex-start',
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 28,
    marginBottom: 18,
    alignSelf: 'center',
    color: '#3a3a3a',
    letterSpacing: 1,
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'center',
    width: '100%',
    backgroundColor: '#f6f8fb',
    borderRadius: 16,
    padding: 8,
    shadowColor: '#b0b0b0',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  textInput: {
    borderWidth: 0,
    padding: 12,
    flex: 1,
    marginRight: 10,
    borderRadius: 12,
    backgroundColor: '#f6f8fb',
    fontSize: 17,
    color: '#222',
  },
  addButton: {
    backgroundColor: '#6c63ff',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#6c63ff',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  addButtonText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  flatList: {
    flex: 1,
    width: '100%',
  },
  flatListContent: {
    paddingBottom: 100,
  },
  taskItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f6f8fb',
    borderRadius: 16,
    marginBottom: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    shadowColor: '#b0b0b0',
    shadowOpacity: 0.10,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  taskItemCompleted: {
    backgroundColor: '#e0e0e0',
    opacity: 0.7,
  },
  checkIcon: {
    fontSize: 26,
    marginRight: 12,
    color: '#6c63ff',
  },
  checkIconCompleted: {
    color: '#aaa',
  },
  taskText: {
    flex: 1,
    fontSize: 18,
    color: '#222',
  },
  completedText: {
    color: '#aaa',
    textDecorationLine: 'line-through',
  },
  editInput: {
    backgroundColor: '#e9ecf5',
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 18,
    marginRight: 8,
  },
  taskActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 6,
  },
  iconButton: {
    marginLeft: 4,
    padding: 7,
    borderRadius: 10,
    backgroundColor: '#e9ecf5',
    elevation: 1,
  },
  iconButtonText: {
    fontSize: 20,
  },
  deleteAllButton: {
    backgroundColor: '#ff6b6b',
    borderRadius: 20,
    paddingHorizontal: 28,
    paddingVertical: 14,
    marginTop: 8,
    elevation: 3,
    shadowColor: '#ff6b6b',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  deleteAllButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    marginTop: 40,
    fontSize: 17,
  },
});
