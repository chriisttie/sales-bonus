/** часть 1
 * Функция для расчета выручки
 * @param purchase запись о покупке
 * @param _product карточка товара
 * @returns {number}
 */
/*               function calculateSimpleRevenue(purchase, _product) {
  // @TODO: Расчет выручки от операции
  // Сначала проверяю, есть ли товар
  if (!_product) {
    console.error("Товар не указан");
    return 0;
  }

  const salePrice = purchase.sale_price ?? _product.price ?? 0;
  // В значение SalePrice идет цена либо из purchase, либо из _product, либо ноль.
  // оператор ?? возвращает правую часть, только если левая null или undefined.

  const quantity = Math.max(0, purchase.quantity || 0);
  // функция Math.max возвращает наибольшее значение.
  // Оператор || означает, что берется либо purchase.quantity, либо если его нет, он 0, null, undefined, то ноль.
  //  Здесь берем количество продаж.

  const discount = Math.min(100, Math.max(0, purchase.discount || 0));
  // Здесь берем скидку. Минимальное значение или 100.
  // В мин. значении берем скидку из записях о покупке (purchase), если ее нет то ноль.

  if (salePrice < 0 || !isFinite(salePrice)) {
    // isFinite функция, которая проверяет, что число обычное и конечное, а не NaN, infinity, буквы и тд.
    // а здесь !, который означает инверсию функции - т.е. если прайс меньше нуля или не конечное, не обычное число, то {}
    console.error("Некорректная цена", { salePrice, purchase, _product });
    return 0;
  }
  return salePrice * quantity * (1 - discount / 100);                          
}                          */

/* ПРОВЕРКА ДРУГОГО РЕШЕНИЯ 
function calculateSimpleRevenue(purchase, _product) {
  // @TODO: Расчет выручки от операции
  // Сначала проверяю, есть ли товар
  if (!_product) {
    console.error("Товар не указан");
    return 0;
  }
  const discount = Number(purchase.discount ?? 0);
  const sale_price = Number(
    purchase.sale_price ?? _product?.sale_price ?? purchase.price ?? 0,
  );
  const quantity = Number(purchase.quantity ?? 0);

  const discountFactor = 1 - discount / 100;
  const safeDiscountFactor = isFinite(discountFactor) ? discountFactor : 1;
  const revenue = sale_price * quantity * safeDiscountFactor;
  return Number(revenue || 0);
} */

function calculateSimpleRevenue(purchase, _product) {
  if (!_product) {
    console.error("Товар не указан");
    return 0;
  }

  const discount = Number(purchase.discount ?? 0);
  const sale_price = Number(purchase.sale_price ?? _product?.sale_price ?? 0);
  const quantity = Number(purchase.quantity ?? 1);

  if (quantity <= 0 || sale_price <= 0) {
    return 0;
  }

  const clampedDiscount = Math.max(0, Math.min(100, discount));
  return sale_price * quantity * (1 - clampedDiscount / 100);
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

  const { profitMargin } = options;
  if (profitMargin !== undefined) {
    if (
      typeof profitMargin !== "number" ||
      profitMargin < 0 ||
      profitMargin > 1
    ) {
      throw new Error("profitMargin must be a number between 0 and 1");
    }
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

  // 5. Расчёт выручки и прибыли БЕЗ ОКРУГЛЕНИЙ
  data.purchase_records.forEach((record) => {
    const seller = sellerIndex[record.seller_id];
    if (!seller) {
      console.warn(`Продавец с id "${record.seller_id}" не найден.`);
      return;
    }
    seller.sales_count += 1;

    record.items.forEach((item) => {
      const product = productIndex[item.sku];
      if (!product) {
        console.warn(`Товар с sku "${item.sku}" не найден в каталоге.`);
        return;
      }

      // Выручка по товару — БЕЗ ОКРУГЛЕНИЯ!
      const itemRevenue = calculateRevenue(item, product);

      // Себестоимость — БЕЗ ОКРУГЛЕНИЯ!
      const cost = product.purchase_price * item.quantity;

      // Прибыль — БЕЗ ОКРУГЛЕНИЯ!
      const profit = itemRevenue - cost;

      // Накопление точных значений
      seller.revenue += itemRevenue;
      seller.profit += profit;

      // Учёт количества
      seller.products_sold[item.sku] =
        (seller.products_sold[item.sku] || 0) + item.quantity;
    });
  });

  // 6. Сортировка по прибыли
  sellerStats.sort((a, b) => b.profit - a.profit);

  // 7. Расчёт бонусов (на основе точного profit)
  const totalSellers = sellerStats.length;
  sellerStats.forEach((seller, index) => {
    seller.bonus = calculateBonus(index, totalSellers, seller);
    seller.top_products = Object.entries(seller.products_sold)
      .map(([sku, quantity]) => ({ sku, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);
  });

  // 8. ФИНАЛЬНОЕ ОКРУГЛЕНИЕ ТОЛЬКО ЗДЕСЬ — через toFixed(2) + унарный +
  return sellerStats.map((seller) => ({
    seller_id: seller.seller_id,
    name: seller.name,
    revenue: +seller.revenue.toFixed(2),
    profit: +seller.profit.toFixed(2),
    sales_count: seller.sales_count,
    top_products: (seller.top_products || []).map((p) => ({
      sku: p.sku,
      quantity: p.quantity,
    })),
    bonus: +seller.bonus.toFixed(2),
  }));
}
