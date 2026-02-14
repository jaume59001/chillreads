import { useEffect, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { type Book, loadBooks, saveBooks } from '@/lib/books-store';

const parsePages = (value: string) => {
  const numeric = Number.parseInt(value.replace(/[^0-9]/g, ''), 10);
  return Number.isFinite(numeric) ? Math.max(0, numeric) : 0;
};

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const cardBackground = colorScheme === 'dark' ? '#1F2326' : '#F4F6F8';
  const borderColor = colorScheme === 'dark' ? '#2B2F33' : '#E1E6EA';

  const [books, setBooks] = useState<Book[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPages, setNewPages] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPages, setEditPages] = useState('');

  useEffect(() => {
    let active = true;
    loadBooks().then((loaded) => {
      if (active) {
        setBooks(loaded);
        setIsReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isReady) {
      return;
    }
    saveBooks(books);
  }, [books, isReady]);

  const handleAddBook = () => {
    const trimmed = newTitle.trim();
    if (!trimmed) {
      return;
    }

    const timestamp = Date.now();
    const book: Book = {
      id: `${timestamp}-${Math.random().toString(36).slice(2, 8)}`,
      title: trimmed,
      pagesRead: parsePages(newPages),
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    setBooks((prev) => [book, ...prev]);
    setNewTitle('');
    setNewPages('');
    Keyboard.dismiss();
  };

  const updatePages = (id: string, delta: number) => {
    const timestamp = Date.now();
    setBooks((prev) =>
      prev.map((book) =>
        book.id === id
          ? {
              ...book,
              pagesRead: Math.max(0, book.pagesRead + delta),
              updatedAt: timestamp,
            }
          : book
      )
    );
  };

  const startEdit = (book: Book) => {
    setEditingId(book.id);
    setEditTitle(book.title);
    setEditPages(String(book.pagesRead));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditPages('');
  };

  const saveEdit = (id: string) => {
    const trimmed = editTitle.trim();
    if (!trimmed) {
      return;
    }

    const timestamp = Date.now();
    setBooks((prev) =>
      prev.map((book) =>
        book.id === id
          ? {
              ...book,
              title: trimmed,
              pagesRead: parsePages(editPages),
              updatedAt: timestamp,
            }
          : book
      )
    );
    cancelEdit();
  };

  const deleteBook = (id: string) => {
    setBooks((prev) => prev.filter((book) => book.id !== id));
    if (editingId === id) {
      cancelEdit();
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.select({ ios: 'padding', android: undefined })}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.headerRow}>
            <View>
              <ThemedText type="title" style={{ fontFamily: Fonts.rounded }}>
                ChillReads
              </ThemedText>
              <ThemedText style={styles.subtitle}>
                Track pages read and keep your list tidy.
              </ThemedText>
            </View>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: cardBackground, borderColor },
            ]}>
            <ThemedText type="subtitle">Add a Book</ThemedText>
            <TextInput
              placeholder="Book title"
              placeholderTextColor={palette.icon}
              style={[styles.input, { color: palette.text, borderColor }]}
              value={newTitle}
              onChangeText={setNewTitle}
              returnKeyType="next"
            />
            <TextInput
              placeholder="Pages read so far"
              placeholderTextColor={palette.icon}
              style={[styles.input, { color: palette.text, borderColor }]}
              value={newPages}
              onChangeText={setNewPages}
              keyboardType="number-pad"
              returnKeyType="done"
            />
            <Pressable
              onPress={handleAddBook}
              style={({ pressed }) => [
                styles.primaryButton,
                { backgroundColor: palette.tint },
                pressed && styles.pressed,
              ]}>
              <ThemedText style={styles.primaryButtonText}>Add Book</ThemedText>
            </Pressable>
          </View>

          <View style={styles.listHeader}>
            <ThemedText type="subtitle">Your Books</ThemedText>
            <ThemedText style={styles.helperText}>{books.length} total</ThemedText>
          </View>

          {books.length === 0 ? (
            <View style={[styles.card, { backgroundColor: cardBackground, borderColor }]}>
              <ThemedText style={styles.helperText}>
                Add your first book to start tracking progress.
              </ThemedText>
            </View>
          ) : (
            books.map((book) => {
              const isEditing = editingId === book.id;
              return (
                <View
                  key={book.id}
                  style={[styles.card, { backgroundColor: cardBackground, borderColor }]}>
                  <View style={styles.bookHeader}>
                    <ThemedText type="defaultSemiBold" style={styles.bookTitle}>
                      {book.title}
                    </ThemedText>
                    <ThemedText style={styles.pagesText}>{book.pagesRead} pages</ThemedText>
                  </View>

                  <View style={styles.quickRow}>
                    {[1, 5, 20].map((value) => (
                      <Pressable
                        key={`${book.id}-quick-${value}`}
                        onPress={() => updatePages(book.id, value)}
                        style={({ pressed }) => [
                          styles.quickButton,
                          { borderColor, backgroundColor: palette.background },
                          pressed && styles.pressed,
                        ]}>
                        <ThemedText style={styles.quickText}>+{value}</ThemedText>
                      </Pressable>
                    ))}
                    <Pressable
                      onPress={() => updatePages(book.id, -1)}
                      style={({ pressed }) => [
                        styles.quickButton,
                        { borderColor, backgroundColor: palette.background },
                        pressed && styles.pressed,
                      ]}>
                      <ThemedText style={styles.quickText}>-1</ThemedText>
                    </Pressable>
                  </View>

                  {isEditing ? (
                    <View style={styles.editSection}>
                      <TextInput
                        placeholder="Edit title"
                        placeholderTextColor={palette.icon}
                        style={[styles.input, { color: palette.text, borderColor }]}
                        value={editTitle}
                        onChangeText={setEditTitle}
                      />
                      <TextInput
                        placeholder="Edit pages read"
                        placeholderTextColor={palette.icon}
                        style={[styles.input, { color: palette.text, borderColor }]}
                        value={editPages}
                        onChangeText={setEditPages}
                        keyboardType="number-pad"
                      />
                      <View style={styles.editActionRow}>
                        <Pressable
                          onPress={() => saveEdit(book.id)}
                          style={({ pressed }) => [
                            styles.primaryButton,
                            styles.fullWidthButton,
                            { backgroundColor: palette.tint },
                            pressed && styles.pressed,
                          ]}>
                          <ThemedText style={styles.primaryButtonText}>Save</ThemedText>
                        </Pressable>
                        <Pressable
                          onPress={cancelEdit}
                          style={({ pressed }) => [
                            styles.secondaryButton,
                            styles.fullWidthButton,
                            { borderColor },
                            pressed && styles.pressed,
                          ]}>
                          <ThemedText style={styles.secondaryButtonText}>Cancel</ThemedText>
                        </Pressable>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.actionRow}>
                      <Pressable
                        onPress={() => startEdit(book)}
                        style={({ pressed }) => [
                          styles.secondaryButton,
                          { borderColor },
                          pressed && styles.pressed,
                        ]}>
                        <ThemedText style={styles.secondaryButtonText}>Edit</ThemedText>
                      </Pressable>
                      <Pressable
                        onPress={() => deleteBook(book.id)}
                        style={({ pressed }) => [
                          styles.dangerButton,
                          { borderColor },
                          pressed && styles.pressed,
                        ]}>
                        <ThemedText style={styles.dangerButtonText}>Delete</ThemedText>
                      </Pressable>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 120,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subtitle: {
    marginTop: 6,
    opacity: 0.8,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  primaryButton: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontWeight: '600',
  },
  dangerButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  dangerButtonText: {
    fontWeight: '600',
    color: '#C83A3A',
  },
  pressed: {
    opacity: 0.7,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  helperText: {
    opacity: 0.7,
  },
  bookHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  bookTitle: {
    flex: 1,
    fontSize: 18,
  },
  pagesText: {
    fontSize: 14,
    opacity: 0.7,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  quickText: {
    fontWeight: '600',
  },
  editSection: {
    gap: 10,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  editActionRow: {
    gap: 10,
  },
  fullWidthButton: {
    width: '100%',
    minHeight: 48,
    justifyContent: 'center',
  },
});
