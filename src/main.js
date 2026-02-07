/** часть 1
 * Функция для расчета выручки
 * @param purchase запись о покупке
 * @param _product карточка товара
 * @returns {number}
 */
function calculateSimpleRevenue(purchase, _product) {
  // @TODO: Расчет выручки от операции
  // Сначала проверяю, есть ли товар
  if (!_product) {
    console.error("Товар не указан");
    return 0;
  }

  const SalePrice = purchase.sale_price ?? _product.sale_price ?? 0;
  // В значение SalePrice идет цена либо из purchase, либо из _product, либо ноль.
  // оператор ?? возвращает правую часть, только если левая null или undefined.

  const quantity = Math.max(0, purchase.quantity || 0);
  // функция Math.max возвращает наибольшее значение.
  // Оператор || означает, что берется либо purchase.quantity, либо если его нет, он 0, null, undefined, то ноль.
  //  Здесь берем количество продаж.

  const discount = Math.min(100, Math.max(0, purchase.discount || 0));
  // Здесь берем скидку. Минимальное значение или 100.
  // В мин. значении берем скидку из записях о покупке (purchase), если ее нет то ноль.

  if (SalePrice < 0 || !isFinite(SalePrice)) {
    // isFinite функция, которая проверяет, что число обычное и конечное, а не NaN, infinity, буквы и тд.
    // а здесь !, который означает инверсию функции - т.е. если прайс меньше нуля или не конечное, не обычное число, то {}
    console.error("Некорректная цена", { SalePrice, purchase, _product });
    return 0;
  }
  return SalePrice * quantity * (1 - discount / 100);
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

/**
 * Функция для анализа данных продаж
 * @param data
 * @param options
 * @returns {{revenue, top_products, bonus, name, sales_count, profit, seller_id}[]}
 */
function analyzeSalesData(data, options) {
  // @TODO: Проверка входных данных
  // @TODO: Проверка наличия опций
  // @TODO: Подготовка промежуточных данных для сбора статистики
  // @TODO: Индексация продавцов и товаров для быстрого доступа
  // @TODO: Расчет выручки и прибыли для каждого продавца
  // @TODO: Сортировка продавцов по прибыли
  // @TODO: Назначение премий на основе ранжирования
  // @TODO: Подготовка итоговой коллекции с нужными полями
}
