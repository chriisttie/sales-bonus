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
  const quantity = Number(purchase.quantity ?? 1); // было 0, теперь 1

  if (quantity <= 0 || sale_price <= 0) {
    return 0;
  }

  const priceInCents = Math.round(sale_price * 100);
  const totalCentsBeforeDiscount = priceInCents * quantity;

  const clampedDiscount = Math.max(0, Math.min(100, discount));

  const totalCentsAfterDiscount = Math.round(
    (totalCentsBeforeDiscount * (100 - clampedDiscount)) / 100,
  );

  return totalCentsAfterDiscount / 100;
}

/**  часть 2
 * Функция для расчета бонусов
 * @param index порядковый номер в отсортированном массиве
 * @param total общее число продавцов
 * @param seller карточка продавца
 * @returns {number}
 */
function calculateBonusByProfit(index, total, seller) {
  // @TODO: Расчет бонуса от позиции в рейтинге
  const { profit } = seller;

  if (index === 0) {
    return profit * 0.15; //если первое место (номер 0) - то 15% бонусов
  } else if (index === 1 || index === 2) {
    return profit * 0.1; // аналогично 10% для второго и третьего мест
  } else if (index === total - 1) {
    return 0;
  } else {
    return profit * 0.05; // пять процентов бонусов всем, кроме самого последнего места
  }
}

/** часть 3
 * Функция для анализа данных продаж
 * @param data
 * @param options
 * @returns {{revenue, top_products, bonus, name, sales_count, profit, seller_id}[]}
 */
function analyzeSalesData(data, options) {
  // 1 @TODO: Проверка входных данных
  if (data == null || typeof data !== "object" || Array.isArray(data)) {
    //если дата равна null или undefined, тип даты это не объект, дата это массив, то ошибка
    throw new Error("Data must be a plain object");
  }
  // После проверки, что data объект
  if (!data.sellers) {
    throw new Error("Missing required field: data.sellers");
  }
  if (!data.products) {
    throw new Error("Missing required field: data.products");
  }
  if (!data.purchase_records) {
    throw new Error("Missing required field: data.purchase_records");
  }

  const fields = ["purchase_records", "products", "sellers"]; //три обязательных поля в массиве
  fields.forEach((field) => {
    //функция выполняется для каждого элемента массива
    const value = data[field]; //значение = дата из поля
    if (!Array.isArray(value)) {
      //если значение не массив, то ошибка
      throw new Error(`Missing or invalid array: data.${field}`);
    }
    if (!value.length) {
      //если длина массива ноль или не найдена, то ошибка
      throw new Error(`Empty array not allowed: data.${field}`);
    }
  });

  // 2 @TODO: Проверка наличия опций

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

  // profitMargin проверю отдельно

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

  // 3 @TODO: Подготовка промежуточных данных для сбора статистики

  const sellerStats = data.sellers.map((seller) => ({
    seller_id: seller.id,
    name: `${seller.first_name} ${seller.last_name}`,
    revenue: 0,
    profit: 0,
    sales_count: 0,
    products_sold: {},
    top_products: [],
  }));

  // 4 @TODO: Индексация продавцов и товаров для быстрого доступа через циклы

  const sellerIndex = {};
  for (let seller of sellerStats) {
    sellerIndex[seller.seller_id] = seller;
  }
  const productIndex = {};
  for (let product of data.products) {
    productIndex[product.sku] = product;
  }

  // 5 @TODO: Расчет выручки и прибыли для каждого продавца

  data.purchase_records.forEach((record) => {
    const seller = sellerIndex[record.seller_id];
    if (!seller) {
      console.warn(`Продавец с id "${record.seller_id}" не найден.`);
      return;
    }
    seller.sales_count += 1;
    let recordRevenue = 0;
    let recordProfit = 0;

    record.items.forEach((item) => {
      const product = productIndex[item.sku];
      if (!product) {
        console.warn(`Товар с sku "${item.sku}" не найден в каталоге.`);
        return;
      }

      const itemRevenue = calculateRevenue(item, product);
      // Округляю каждый вклад до 2 знаков сразу
      const roundedItemRevenue = Math.round(itemRevenue * 100) / 100;

      const cost = product.purchase_price * item.quantity;
      const itemProfit = roundedItemRevenue - cost;
      const roundedItemProfit = Math.round(itemProfit * 100) / 100;

      recordRevenue =
        Math.round((recordRevenue + roundedItemRevenue) * 100) / 100;
      recordProfit = Math.round((recordProfit + roundedItemProfit) * 100) / 100;

      if (!seller.products_sold[item.sku]) {
        seller.products_sold[item.sku] = 0;
      }
      seller.products_sold[item.sku] += item.quantity;
    });

    seller.revenue = Math.round((seller.revenue + recordRevenue) * 100) / 100;
    seller.profit = Math.round((seller.profit + recordProfit) * 100) / 100;
  });

  // 6 @TODO: Сортировка продавцов по прибыли

  sellerStats.sort((a, b) => b.profit - a.profit);

  // 7 @TODO: Назначение премий на основе ранжирования

  const totalSellers = sellerStats.length;
  sellerStats.forEach((seller, index) => {
    seller.bonus = calculateBonus(index, totalSellers, seller);
    seller.top_products = Object.entries(seller.products_sold)
      .map(([sku, quantity]) => ({ sku, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);
  });

  // 8 @TODO: Подготовка итоговой коллекции с нужными полями

  const result = sellerStats.map((seller) => ({
    seller_id: seller.seller_id,
    name: seller.name,
    revenue: Math.round((seller.revenue || 0) * 100) / 100,
    profit: Math.round((seller.profit || 0) * 100) / 100,
    sales_count: seller.sales_count,
    top_products: (seller.top_products || []).map((product) => ({
      sku: product.sku,
      quantity: product.quantity,
    })),
    bonus: Math.round((seller.bonus || 0) * 100) / 100,
  }));

  return result;
}
