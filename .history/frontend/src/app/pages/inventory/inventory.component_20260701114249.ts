view(item: Inventory): void {
  console.log('VIEW INVENTORY:', item);

  alert(
    `Product ID: ${item.product_id}\n` +
    `Total Stock: ${item.total_stock}\n` +
    `Available: ${item.available_stock}\n` +
    `Reserved: ${item.reserved_stock ?? 0}`
  );
}