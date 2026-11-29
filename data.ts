import tigerBites from "./catalog/tiger-bites.json";

export const meals = tigerBites.meals.map((dish, i) => {
  const tags = ["米饭"];
  if (dish.name.includes("鸡")) tags.push("鸡肉");
  if (dish.name.includes("牛")) tags.push("牛肉");
  if (/卤肉|扣肉|大排/.test(dish.name)) tags.push("猪肉");
  const ingredients = [...tags, ...["葱","姜","蒜","辣椒"].filter(x => dish.description.includes(x))];
  return {
    i, name: dish.name, image: dish.image, mainDishId: String(dish.id),
    contents: dish.description.includes("配菜") ? dish.name + " · 每日配菜" : dish.name,
    shop: tigerBites.shop, c: "中餐", p: dish.min_price, fee: tigerBites.deliveryFeeEstimate,
    t: tigerBites.deliveryMinutes, r: tigerBites.rating, tags, ingredients,
  };
});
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
  return meal.p + meal.fee;
}
