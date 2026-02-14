import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { loadBooks, type Book } from '@/lib/books-store';

export default function StatsScreen() {
  const colorScheme = useColorScheme();
  const cardBackground = colorScheme === 'dark' ? '#1F2326' : '#F4F6F8';
  const borderColor = colorScheme === 'dark' ? '#2B2F33' : '#E1E6EA';

  const [books, setBooks] = useState<Book[]>([]);

  const refresh = useCallback(() => {
    loadBooks().then(setBooks);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const stats = useMemo(() => {
    const totalBooks = books.length;
    const totalPages = books.reduce((sum, book) => sum + book.pagesRead, 0);
    const averagePages = totalBooks > 0 ? Math.round(totalPages / totalBooks) : 0;
    return { totalBooks, totalPages, averagePages };
  }, [books]);

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <ThemedText type="title" style={{ fontFamily: Fonts.rounded }}>
            Progress
          </ThemedText>
          <ThemedText style={styles.subtitle}>A quick snapshot of your reading.</ThemedText>
        </View>

        <View style={[styles.card, { backgroundColor: cardBackground, borderColor }]}>
          <ThemedText type="subtitle">Books tracked</ThemedText>
          <ThemedText style={styles.statValue}>{stats.totalBooks}</ThemedText>
        </View>

        <View style={[styles.card, { backgroundColor: cardBackground, borderColor }]}>
          <ThemedText type="subtitle">Total pages read</ThemedText>
          <ThemedText style={styles.statValue}>{stats.totalPages}</ThemedText>
        </View>

        <View style={[styles.card, { backgroundColor: cardBackground, borderColor }]}>
          <ThemedText type="subtitle">Average pages per book</ThemedText>
          <ThemedText style={styles.statValue}>{stats.averagePages}</ThemedText>
        </View>

        {books.length === 0 && (
          <View style={[styles.card, { backgroundColor: cardBackground, borderColor }]}>
            <ThemedText style={styles.helperText}>
              Add a book on the Library tab to see stats here.
            </ThemedText>
          </View>
        )}
      </ScrollView>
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
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0a7ea4',
  },
  helperText: {
    opacity: 0.7,
  },
});
