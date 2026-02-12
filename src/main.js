/** часть 1
 * Функция для расчета выручки
 * @param purchase запись о покупке
 * @param _product карточка товара
 * @returns {number}
 */

// @TODO: Расчет выручки от операции

function calculateSimpleRevenue(purchase, _product) {
  if (!_product) {
    console.error("Товар не указан");
    return 0;
  }

  const discount = 1 - purchase.discount / 100;
  const sale_price = Number(purchase.sale_price ?? _product?.sale_price ?? 0);
  const quantity = Number(purchase.quantity ?? 1);

  if (quantity <= 0 || sale_price <= 0) {
    return 0;
  }

  return sale_price * quantity * discount;
}

/**
 * Функция для расчета бонусов
 * @param {number} index - порядковый номер в отсортированном массиве
 * @param {number} total - общее число продавцов
 * @param {Object} seller - карточка продавца
 * @returns {number}
 */
function calculateBonusByProfit(index, total, seller) {
  const { profit } = seller;

  if (index === 0) {
    return profit * 0.15;
  } else if (index === 1 || index === 2) {
    return profit * 0.1;
  } else if (index === total - 1) {
    return 0;
  } else {
    return profit * 0.05;
  }
}

/**
 * Функция для анализа данных продаж
 * @param {Object} data
 * @param {Object} options
 * @returns {{revenue, top_products, bonus, name, sales_count, profit, seller_id}[]}
 */
function analyzeSalesData(data, options) {
  // 1. Проверка входных данных
  if (data == null || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Data must be a plain object");
  }
  if (!data.sellers) {
    throw new Error("Missing required field: data.sellers");
  }
  if (!data.products) {
    throw new Error("Missing required field: data.products");
  }
  if (!data.purchase_records) {
    throw new Error("Missing required field: data.purchase_records");
  }

  const fields = ["purchase_records", "products", "sellers"];
  fields.forEach((field) => {
    const value = data[field];
    if (!Array.isArray(value)) {
      throw new Error(`Missing or invalid array: data.${field}`);
    }
    if (!value.length) {
      throw new Error(`Empty array not allowed: data.${field}`);
    }
  });

  // 2. Проверка опций
  if (!options || typeof options !== "object") {
    throw new Error("Options must be an object");
  }

  const { calculateRevenue, calculateBonus } = options;
  if (typeof calculateRevenue !== "function") {
    throw new Error("calculateRevenue must be a function");
  }
  if (typeof calculateBonus !== "function") {
    throw new Error("calculateBonus must be a function");
  }

  // 3. Подготовка статистики по продавцам
  const sellerStats = data.sellers.map((seller) => ({
    seller_id: seller.id,
    name: `${seller.first_name} ${seller.last_name}`,
    revenue: 0,
    profit: 0,
    sales_count: 0,
    products_sold: {},
    top_products: [],
  }));

  // 4. Индексация
  const sellerIndex = {};
  for (const seller of sellerStats) {
    sellerIndex[seller.seller_id] = seller;
  }
  const productIndex = {};
  for (const product of data.products) {
    productIndex[product.sku] = product;
  }

  // 5. Расчёт выручки и прибыли
  data.purchase_records.forEach((record) => {
    const seller = sellerIndex[record.seller_id];

    seller.sales_count += 1;

    seller.revenue += record.total_amount - record.total_discount;

    record.items.forEach((item) => {
      const product = productIndex[item.sku];

      // Себестоимость
      const cost = product.purchase_price * item.quantity;

      // Выручка по товару
      const revenue = calculateRevenue(item, product);

      item.revenue = calculateSimpleRevenue(item, product);
      const profit = revenue - cost;
      seller.profit += item.revenue - cost;

      if (!seller.products_sold[item.sku]) seller.products_sold[item.sku] = 0;
      seller.products_sold[item.sku] += item.quantity;
    });
  });

  // 6. Сортировка по прибыли
  sellerStats.sort((a, b) => b.profit - a.profit);

  // 7. Расчёт бонусов
  const totalSellers = sellerStats.length;
  sellerStats.forEach((seller, index) => {
    seller.bonus = calculateBonus(index, totalSellers, seller);
    seller.top_products = Object.entries(seller.products_sold)
      .map(([sku, quantity]) => ({ sku, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);
  });

  // 8. итоговый отчет
  return sellerStats.map((seller) => ({
    seller_id: seller.seller_id,
    name: seller.name,
    revenue: +seller.revenue.toFixed(2),
    profit: +seller.profit.toFixed(2),
    sales_count: +seller.sales_count,
    top_products: (seller.top_products || []).map((p) => ({
      sku: p.sku,
      quantity: p.quantity,
    })),
    bonus: +seller.bonus.toFixed(2),
  }));
}
