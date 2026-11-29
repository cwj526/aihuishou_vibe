import catalog from "./catalog/shop-meals.json";
export const meals = catalog.map((dish, i) => ({
  ...dish, i, r: dish.r ?? 0, ingredients: dish.tags, mainDishId: dish.name,
  contents: dish.name === "卤肉饭" ? "卤肉 · 米饭 · 每日配菜" : dish.name,
}));
export const labels = [
  "不想动脑，帮我安排",
  "忙到飞起",
  "省钱吃饱",
  "轻盈一下",
  "换换口味",
  "工位友好",
  "奖励自己",
  "从我常吃的午餐里选",
  "今天想吃鱼，30分钟内送到，别太油",
  "想吃鱼，25元以内，30分钟内送到",
  "想吃日料，30元以内",
  "下午要见客户，想吃清淡一点的",
  "换成面条吧",
  "预算改成30元以内",
];
export const fresh = { lo: 0, hi: 80, t: 0, c: "全部", sort: "智能推荐" };
export const habits = [
  "主菜不连续重复",
  "优先有主食",
  "少油少炸",
  "中餐优先",
  "高蛋白质",
  "西餐优先",
  "日料优先",
  "清淡优先",
  "荤素搭配",
  "外国菜系优先",
];

export function deliveredPrice(meal: (typeof meals)[number]) {
  return (Math.round(meal.p * 10) + Math.round(meal.fee * 10)) / 10;
}
