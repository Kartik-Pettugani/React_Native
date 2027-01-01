import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CartRow from '@/components/CartRow';
import { useCart } from '@/context/CartContext';
import { formatItemCount, formatPrice } from '@/utils/cartFormatting';

export default function CartScreen() {
  const router = useRouter();
  const { cartItems, totalItems, totalAmount, clearCart } = useCart();
  const [confirming, setConfirming] = useState(false);
  const count = formatItemCount(totalItems);
  const amount = formatPrice(totalAmount);

  function confirmClear() {
    setConfirming(false);
    clearCart();
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
      {totalItems === 0 ? (
        <View style={styles.empty}>
          <Text accessibilityRole="header" style={styles.heading}>Your cart is empty</Text>
          <Text style={styles.message}>Explore the campus store to find your essentials.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.dismissTo('/')}
            style={({ pressed }) => [styles.shop, pressed && styles.pressed]}>
            <Text style={styles.shopLabel}>Start Shopping</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.content}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.heading}>Your cart</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setConfirming(true)}
              style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
              <Text style={styles.clearLabel}>Clear Cart</Text>
            </Pressable>
          </View>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.product.id}
            renderItem={({ item }) => <CartRow item={item} />}
            contentContainerStyle={styles.list}
          />
          <View
            accessible
            accessibilityLabel={`Cart total, ${count}, ${amount}`}
            accessibilityLiveRegion="polite"
            style={styles.footer}>
            <Text style={styles.totalLabel}>Total · {count}</Text>
            <Text style={styles.amount}>{amount}</Text>
          </View>
        </View>
      )}
      <Modal
        transparent
        visible={confirming}
        onRequestClose={() => setConfirming(false)}>
        <View style={styles.backdrop}>
          <View accessibilityViewIsModal style={styles.dialog}>
            <Text accessibilityRole="header" style={styles.dialogTitle}>Clear your cart?</Text>
            <Text style={styles.message}>This will remove all items from your cart.</Text>
            <View style={styles.choices}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirming(false)}
                style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
                <Text style={styles.cancelLabel}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={confirmClear}
                style={({ pressed }) => [styles.button, styles.confirm, pressed && styles.pressed]}>
                <Text style={styles.confirmLabel}>Clear Cart</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAF7EF' },
  content: {
    flex: 1,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 600,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingTop: 14,
    paddingLeft: 20,
    paddingRight: 6,
  },
  heading: { color: '#183E32', fontSize: 28, fontWeight: '700' },
  button: {
    minHeight: 44,
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderRadius: 10,
  },
  pressed: { opacity: 0.7 },
  clearLabel: { color: '#983F30', fontSize: 16, fontWeight: '600' },
  list: { padding: 16, gap: 12 },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: '#183E32',
    marginHorizontal: 16,
    marginVertical: 10,
    padding: 20,
    borderRadius: 18,
  },
  totalLabel: { color: '#FFFCF2', fontSize: 17, fontWeight: '600' },
  amount: { color: '#E8C773', fontSize: 22, fontWeight: '700' },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  message: { color: '#415247', textAlign: 'center', fontSize: 16, lineHeight: 23 },
  shop: {
    marginTop: 8,
    paddingVertical: 14,
    paddingHorizontal: 24,
    backgroundColor: '#183E32',
    borderRadius: 12,
  },
  shopLabel: { color: '#FFFCF2', fontSize: 16, fontWeight: '700' },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(12, 31, 24, 0.48)',
    padding: 20,
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFEFA',
    borderRadius: 18,
    padding: 22,
    gap: 12,
  },
  dialogTitle: { color: '#183E32', textAlign: 'center', fontSize: 22, fontWeight: '700' },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginTop: 8,
  },
  cancelLabel: { color: '#183E32', fontSize: 16, fontWeight: '600' },
  confirm: { backgroundColor: '#983F30' },
  confirmLabel: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
