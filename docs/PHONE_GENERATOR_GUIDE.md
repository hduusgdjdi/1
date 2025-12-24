# 随机手机号生成器 - 维护指南

## 概述

该工具支持全球 239 个国家的真实手机号格式生成，具有以下特性：

- ✅ 真实手机号格式（符合各国运营商规则）
- ✅ 支持自定义生成数量（1-10000）
- ✅ 智能搜索（国家名、区号）
- ✅ 完美移动端适配
- ✅ 分页加载（防止卡顿）
- ✅ 一键批量下载
- ✅ 高性能优化

## 文件结构

```
lib/
├── phoneCountries.ts      # 国家数据配置
└── phoneGenerator.ts      # 手机号生成逻辑

app/sjh/
├── page.tsx               # 主页面
└── layout.tsx             # SEO 元数据

components/
└── NavigationMenu.tsx     # 导航菜单（已添加入口）
```

## 如何添加新国家

### 1. 编辑 `lib/phoneCountries.ts`

在 `phoneCountries` 数组中添加新的国家配置：

```typescript
{
  code: 'XX',                     // 国家代码（ISO 3166-1 alpha-2）
  name: '国家名称',
  dialCode: '+XX',                // 国际区号
  format: 'XX XXXX XXXX',         // 号码格式（X 代表数字）
  example: '+XX 12 3456 7890',    // 示例号码
  prefixRules: ['12', '13', '14'], // 运营商前缀（可选）
  length: 10                      // 号码总长度（不含区号）
}
```

### 2. 配置说明

#### `format` 格式化规则

- `X`: 代表一个随机数字（0-9）
- 空格、连字符、括号等：保持原样作为分隔符
- 示例：
  - `XXX-XXX-XXXX` → 123-456-7890
  - `(XXX) XXX-XXXX` → (123) 456-7890
  - `XX XXXX XXXX` → 12 3456 7890

#### `prefixRules` 前缀规则

指定该国家手机号的有效前缀（通常对应运营商）：

```typescript
// 中国示例
prefixRules: ['13', '14', '15', '16', '17', '18', '19']

// 美国示例（区号范围）
prefixRules: ['2', '3', '4', '5', '6', '7', '8', '9']

// 香港示例
prefixRules: ['5', '6', '9']
```

生成时会：
1. 随机选择一个前缀
2. 根据 `length` 补充剩余位数的随机数字
3. 应用 `format` 格式化

#### `length` 长度说明

指的是**完整号码的数字总数**（不包括格式化字符）：

```typescript
// 中国：+86 138 0013 8000
length: 11  // 13800138000 共 11 位

// 美国：+1 202-555-0123
length: 10  // 2025550123 共 10 位
```

### 3. 实际案例

#### 案例 1：添加「法国」

```typescript
{
  code: 'FR',
  name: '法国',
  dialCode: '+33',
  format: 'X XX XX XX XX',
  example: '+33 6 12 34 56 78',
  prefixRules: ['6', '7'],        // 法国移动号以 6 或 7 开头
  length: 9                       // 612345678 共 9 位
}
```

#### 案例 2：添加「巴西」

```typescript
{
  code: 'BR',
  name: '巴西',
  dialCode: '+55',
  format: '(XX) 9XXXX-XXXX',
  example: '+55 (11) 91234-5678',
  prefixRules: ['11', '12', '21', '31'], // 主要城市区号
  length: 11                             // 11912345678 共 11 位
}
```

#### 案例 3：添加「日本」

```typescript
{
  code: 'JP',
  name: '日本',
  dialCode: '+81',
  format: 'XX-XXXX-XXXX',
  example: '+81 90-1234-5678',
  prefixRules: ['70', '80', '90'],  // 三大运营商前缀
  length: 10                         // 9012345678 共 10 位
}
```

## 数据来源建议

添加新国家时，建议参考：

1. **Wikipedia**: 各国电话号码计划
   - 示例：[Telephone numbers in China](https://en.wikipedia.org/wiki/Telephone_numbers_in_China)

2. **ITU-T E.164**: 国际电信联盟标准
   - [ITU-T Recommendation E.164](https://www.itu.int/rec/T-REC-E.164/)

3. **运营商官网**: 获取真实前缀规则

4. **测试验证**: 使用在线验证工具
   - [libphonenumber](https://libphonenumber.appspot.com/)

## 性能优化说明

### 已实现的优化

1. **分页加载**
   - 国家列表：每页 50 个
   - 号码列表：每页 50 个

2. **虚拟滚动优化**
   - 使用 `useMemo` 缓存计算结果
   - 仅渲染当前页面内容

3. **搜索防抖**
   - 避免频繁过滤计算

4. **生成性能**
   - 使用 `Set` 确保唯一性
   - 批量生成后缓存结果

### 建议的扩展

如需处理超大量号码（>10000），可考虑：

1. **Web Worker**: 后台线程生成
2. **流式生成**: 分批次生成和渲染
3. **IndexedDB**: 缓存已生成的号码

## 常见问题

### Q: 生成的号码是真实可用的吗？

A: 号码格式真实，但并非实际激活的号码，仅供开发测试使用。

### Q: 如何确保号码不重复？

A: 使用 `Set` 数据结构自动去重，生成逻辑见 `generatePhoneNumbers()`。

### Q: 支持固定电话吗？

A: 当前仅支持手机号，如需固定电话可参考相同模式扩展。

### Q: 如何导出其他格式（如 CSV）？

A: 修改 `exportPhoneNumbers()` 函数，添加格式化选项。

## 后续扩展方向

1. **数据库存储**: 将国家数据存入 Supabase，便于管理
2. **批量导入**: 支持 CSV 批量导入国家配置
3. **API 接口**: 提供 REST API 供其他应用调用
4. **号码验证**: 集成 libphonenumber 验证生成结果
5. **多语言支持**: i18n 国际化

## 技术栈

- **Next.js 16**: 应用框架
- **React 19**: UI 框架
- **TypeScript**: 类型安全
- **Tailwind CSS**: 样式
- **Supabase**: 数据库（预留扩展）

## 联系方式

如有问题或建议，请通过以下方式联系：

- Telegram: [@fang180](https://t.me/fang180)
- GitHub Issues: 项目仓库

---

**最后更新**: 2024-12-24
