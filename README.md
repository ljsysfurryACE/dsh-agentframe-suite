# dsh-agentframe-suite

**AgentFrame 三件套整合包** —— 一条命令装齐记忆 + 压缩 + 主动调度。

> 三个插件分别被 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)（1300+ ⭐ 社区精选列表）收录。
> 这个整合包把它们打包成一个安装单元。

## 安装

```bash
dsh plugin --profile web add github:ljsysfurryACE/dsh-agentframe-suite
```

一条命令，三个插件全部激活：

| 插件 | 分类 | 干什么 |
|------|------|--------|
| **dsh-compaction** | Tools | 确定性语义提取替换 LLM 摘要（压缩零模型调用） |
| **dsh-memory-director** | Memory | LLM 决策的跨会话记忆（记住什么由模型定） |
| **dsh-aura-scheduler** | Workflow | 价值网络主动调度（V = 紧迫度+相关性−打扰代价） |

## 为什么整合

- **一个入口**：不用分别找三个仓库、装三次
- **配置开箱即用**：cordis.patch.yml 已带完整默认配置
- **协同工作**：compaction 管上下文、memory 管记忆、aura 管主动开口——三件套本来就是一套设计

## 配置

装完可以在设置页/配置里分别调整各插件：

```yaml
- id: compaction-agentframe   # 压缩
  config:
    semantic: true            # 语义提取
    physical: true            # 物理压缩
    bytesPerToken: 7776
- id: memory-director         # 记忆
  config:
    model: deepseek-v4-flash
    dedupThreshold: 0.8
    forgetThreshold: 0.1
- id: aura-scheduler          # 主动调度
  config:
    quietHours: [23, 8]
    offPeakHours: [2, 7]      # 低谷时段省钱
    alpha: 0.4
    beta: 0.4
    delta: 0.2
```

## 验证

```
✅ 三插件 cordis.patch.yml 注册条目完整
✅ suite 服务聚合状态 (compaction/memory/aura)
✅ 依赖版本锁定 (0.1.0 / 0.1.0 / 0.2.0)
```

## 关联仓库

- [dsh-compaction](https://github.com/ljsysfurryACE/dsh-compaction)
- [dsh-memory-director](https://github.com/ljsysfurryACE/dsh-memory-director)
- [dsh-aura-scheduler](https://github.com/ljsysfurryACE/dsh-aura-scheduler)
- [AgentFrame v3](https://github.com/ljsysfurryACE/AgentFrame-v3)

## License

GPL-3.0 © Cloud LTE Studio / AgentFrame
