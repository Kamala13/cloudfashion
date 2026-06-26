import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { catalogApi, referralApi, orderApi, walletApi, wishlistApi } from "../api/endpoints";

export function useProducts(filters = {}) {
  return useQuery({
    queryKey: ["products", filters],
    queryFn: () => catalogApi.products(filters).then((r) => r.data),
  });
}

export function useProduct(idOrSlug) {
  return useQuery({
    queryKey: ["product", idOrSlug],
    queryFn: () => catalogApi.product(idOrSlug).then((r) => r.data),
    enabled: !!idOrSlug,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => catalogApi.categories().then((r) => r.data),
  });
}

export function useReferralDashboard() {
  return useQuery({
    queryKey: ["referral-dashboard"],
    queryFn: () => referralApi.dashboard().then((r) => r.data),
  });
}

export function useReferralTree() {
  return useQuery({
    queryKey: ["referral-tree"],
    queryFn: () => referralApi.tree().then((r) => r.data),
  });
}

export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    queryFn: () => orderApi.list().then((r) => r.data),
  });
}

export function useWallet() {
  return useQuery({
    queryKey: ["wallet"],
    queryFn: () => walletApi.get().then((r) => r.data),
  });
}

export function useWishlist() {
  const queryClient = useQueryClient();

  const list = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => wishlistApi.list().then((r) => r.data),
  });

  const add = useMutation({
    mutationFn: (productId) => wishlistApi.add(productId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["wishlist"] }),
  });

  const remove = useMutation({
    mutationFn: (itemId) => wishlistApi.remove(itemId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["wishlist"] }),
  });

  return { ...list, add, remove };
}
