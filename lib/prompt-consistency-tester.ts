/**
 * 提示词优化一致性测试
 * 检查优化是否过度影响原始意图和风格一致性
 */

import { optimizePrompt } from '@/lib/intelligent-prompt-optimizer'
import { AssetGenerationParams } from '@/types'

interface TestCase {
  name: string
  originalPrompt: string
  params: AssetGenerationParams
  expectedStyle?: string
  expectedElements?: string[]
}

interface TestResult {
  testCase: string
  originalPrompt: string
  optimizedPrompt: string
  negativePrompt: string
  qualityScore: number
  consistencyScore: number
  intentPreservation: number
  issues: string[]
  recommendations: string[]
}

export class PromptConsistencyTester {
  private testCases: TestCase[] = [
    {
      name: '简单角色测试',
      originalPrompt: '精灵法师',
      params: {
        prompt: '精灵法师',
        assetType: 'character',
        style: 'fantasy',
        quality: 'medium',
        model: 'flux',
        width: 512,
        height: 512,
        seed: '',
        negativePrompt: '',
        enableConsistency: true,
        detailLevel: 50,
        colorPalette: 'natural',
        lighting: 'normal',
        aspectRatio: '1:1',
        resolution: '1024x1024'
      },
      expectedElements: ['精灵', '法师', '魔法元素']
    },
    {
      name: '复杂武器测试',
      originalPrompt: '附魔的火焰长剑，带有龙鳞装饰，散发着红色光芒',
      params: {
        prompt: '附魔的火焰长剑，带有龙鳞装饰，散发着红色光芒',
        assetType: 'item',
        style: 'fantasy',
        quality: 'high',
        model: 'flux',
        width: 512,
        height: 512,
        seed: '',
        negativePrompt: '',
        enableConsistency: true,
        detailLevel: 75,
        colorPalette: 'warm',
        lighting: 'dramatic',
        aspectRatio: '16:9',
        resolution: '1024x1024'
      },
      expectedElements: ['剑', '火焰', '龙鳞', '光芒']
    },
    {
      name: '科幻环境测试',
      originalPrompt: '未来城市夜景',
      params: {
        prompt: '未来城市夜景',
        assetType: 'environment',
        style: 'scifi',
        quality: 'high',
        model: 'flux',
        width: 512,
        height: 512,
        seed: '',
        negativePrompt: '',
        enableConsistency: true,
        detailLevel: 60,
        colorPalette: 'cool',
        lighting: 'neon',
        aspectRatio: '16:9',
        resolution: '1024x1024'
      },
      expectedElements: ['城市', '夜景', '未来感']
    },
    {
      name: '卡通角色测试',
      originalPrompt: '可爱的机器人助手',
      params: {
        prompt: '可爱的机器人助手',
        assetType: 'character',
        style: 'cartoon',
        quality: 'medium',
        model: 'flux',
        width: 512,
        height: 512,
        seed: '',
        negativePrompt: '',
        enableConsistency: true,
        detailLevel: 40,
        colorPalette: 'bright',
        lighting: 'soft',
        aspectRatio: '1:1',
        resolution: '1024x1024'
      },
      expectedElements: ['机器人', '可爱', '助手']
    },
    {
      name: '像素艺术测试',
      originalPrompt: '像素风格的宝箱',
      params: {
        prompt: '像素风格的宝箱',
        assetType: 'item',
        style: 'pixel',
        quality: 'low',
        model: 'flux',
        width: 512,
        height: 512,
        seed: '',
        negativePrompt: '',
        enableConsistency: true,
        detailLevel: 30,
        colorPalette: 'limited',
        lighting: 'flat',
        aspectRatio: '1:1',
        resolution: '1024x1024'
      },
      expectedElements: ['像素', '宝箱', '复古游戏']
    }
  ]

  /**
   * 运行所有一致性测试
   */
  runAllTests(): TestResult[] {
    const results: TestResult[] = []

    console.log('🧪 开始提示词优化一致性测试...\n')

    for (const testCase of this.testCases) {
      const result = this.runSingleTest(testCase)
      results.push(result)
      this.printTestResult(result)
    }

    this.printSummary(results)
    return results
  }

  /**
   * 运行单个测试
   */
  private runSingleTest(testCase: TestCase): TestResult {
    const startTime = Date.now()
    
    // 执行优化
    const optimization = optimizePrompt(testCase.originalPrompt, testCase.params)
    
    const endTime = Date.now()
    const processingTime = endTime - startTime

    // 分析一致性
    const consistencyScore = this.calculateConsistencyScore(
      testCase.originalPrompt,
      optimization.optimizedPrompt,
      testCase.expectedElements || []
    )

    // 分析意图保持度
    const intentPreservation = this.calculateIntentPreservation(
      testCase.originalPrompt,
      optimization.optimizedPrompt
    )

    // 识别问题
    const issues = this.identifyIssues(
      testCase,
      optimization,
      consistencyScore,
      intentPreservation
    )

    // 生成建议
    const recommendations = this.generateRecommendations(
      issues,
      consistencyScore,
      intentPreservation
    )

    return {
      testCase: testCase.name,
      originalPrompt: testCase.originalPrompt,
      optimizedPrompt: optimization.optimizedPrompt,
      negativePrompt: optimization.negativePrompt,
      qualityScore: optimization.qualityScore,
      consistencyScore,
      intentPreservation,
      issues,
      recommendations
    }
  }

  /**
   * 计算一致性分数
   */
  private calculateConsistencyScore(
    original: string,
    optimized: string,
    expectedElements: string[]
  ): number {
    let score = 50 // 基础分数

    // 检查期望元素是否保留
    for (const element of expectedElements) {
      if (optimized.toLowerCase().includes(element.toLowerCase())) {
        score += 10
      }
    }

    // 检查风格一致性
    const originalLower = original.toLowerCase()
    const optimizedLower = optimized.toLowerCase()

    // 风格关键词检查
    if (originalLower.includes('奇幻') || originalLower.includes('fantasy')) {
      if (optimizedLower.includes('fantasy')) score += 10
    }
    if (originalLower.includes('科幻') || originalLower.includes('scifi')) {
      if (optimizedLower.includes('sci-fi')) score += 10
    }
    if (originalLower.includes('卡通') || originalLower.includes('cartoon')) {
      if (optimizedLower.includes('cartoon')) score += 10
    }
    if (originalLower.includes('像素') || originalLower.includes('pixel')) {
      if (optimizedLower.includes('pixel')) score += 10
    }

    // 检查素材类型一致性
    if (originalLower.includes('角色') || originalLower.includes('character')) {
      if (optimizedLower.includes('character')) score += 5
    }
    if (originalLower.includes('武器') || originalLower.includes('sword') || originalLower.includes('weapon')) {
      if (optimizedLower.includes('weapon') || optimizedLower.includes('item')) score += 5
    }
    if (originalLower.includes('环境') || originalLower.includes('environment')) {
      if (optimizedLower.includes('environment')) score += 5
    }

    return Math.min(score, 100)
  }

  /**
   * 计算意图保持度
   */
  private calculateIntentPreservation(original: string, optimized: string): number {
    const originalWords = original.toLowerCase().split(/\s+/)
    const optimizedWords = optimized.toLowerCase().split(/\s+/)

    // 计算关键词重叠度
    let overlapCount = 0
    for (const word of originalWords) {
      if (optimizedWords.includes(word)) {
        overlapCount++
      }
    }

    const overlapRatio = overlapCount / originalWords.length
    return Math.round(overlapRatio * 100)
  }

  /**
   * 识别问题
   */
  private identifyIssues(
    testCase: TestCase,
    optimization: any,
    consistencyScore: number,
    intentPreservation: number
  ): string[] {
    const issues: string[] = []

    // 一致性问题
    if (consistencyScore < 70) {
      issues.push('一致性分数过低，可能偏离原始风格')
    }

    // 意图保持问题
    if (intentPreservation < 60) {
      issues.push('意图保持度过低，可能丢失原始关键词')
    }

    // 过度优化问题
    if (optimization.optimizedPrompt.length > testCase.originalPrompt.length * 3) {
      issues.push('提示词过度扩展，可能影响生成精度')
    }

    // 质量分数异常
    if (optimization.qualityScore > 95) {
      issues.push('质量分数异常高，可能存在过度优化')
    }

    // 风格冲突检查
    const originalLower = testCase.originalPrompt.toLowerCase()
    const optimizedLower = optimization.optimizedPrompt.toLowerCase()

    if ((originalLower.includes('卡通') && !optimizedLower.includes('cartoon')) ||
        (originalLower.includes('像素') && !optimizedLower.includes('pixel'))) {
      issues.push('风格关键词丢失，可能导致风格不一致')
    }

    // 负面提示词问题
    if (optimization.negativePrompt.length > 200) {
      issues.push('负面提示词过长，可能过度限制生成')
    }

    return issues
  }

  /**
   * 生成建议
   */
  private generateRecommendations(
    issues: string[],
    consistencyScore: number,
    intentPreservation: number
  ): string[] {
    const recommendations: string[] = []

    if (consistencyScore < 70) {
      recommendations.push('调整优化算法，增强风格一致性权重')
    }

    if (intentPreservation < 60) {
      recommendations.push('提高原始关键词的保留优先级')
    }

    if (issues.some(issue => issue.includes('过度扩展'))) {
      recommendations.push('限制提示词扩展倍数，保持简洁性')
    }

    if (issues.some(issue => issue.includes('质量分数异常'))) {
      recommendations.push('调整质量评分算法，避免过度优化')
    }

    if (issues.some(issue => issue.includes('风格关键词丢失'))) {
      recommendations.push('增强风格关键词的强制保留机制')
    }

    if (issues.some(issue => issue.includes('负面提示词过长'))) {
      recommendations.push('精简负面提示词，保留核心约束')
    }

    if (issues.length === 0) {
      recommendations.push('优化效果良好，保持当前配置')
    }

    return recommendations
  }

  /**
   * 打印测试结果
   */
  private printTestResult(result: TestResult) {
    console.log(`📋 测试案例: ${result.testCase}`)
    console.log(`📝 原始提示词: ${result.originalPrompt}`)
    console.log(`✨ 优化提示词: ${result.optimizedPrompt}`)
    console.log(`🚫 负面提示词: ${result.negativePrompt}`)
    console.log(`📊 质量分数: ${result.qualityScore}`)
    console.log(`🎯 一致性分数: ${result.consistencyScore}`)
    console.log(`💭 意图保持度: ${result.intentPreservation}%`)

    if (result.issues.length > 0) {
      console.log('⚠️  发现问题:')
      result.issues.forEach(issue => console.log(`   - ${issue}`))
    }

    if (result.recommendations.length > 0) {
      console.log('💡 建议:')
      result.recommendations.forEach(rec => console.log(`   - ${rec}`))
    }

    console.log('─'.repeat(80))
    console.log('')
  }

  /**
   * 打印总结
   */
  private printSummary(results: TestResult[]) {
    console.log('📈 测试总结')
    console.log('─'.repeat(50))

    const avgConsistency = results.reduce((sum, r) => sum + r.consistencyScore, 0) / results.length
    const avgIntentPreservation = results.reduce((sum, r) => sum + r.intentPreservation, 0) / results.length
    const avgQuality = results.reduce((sum, r) => sum + r.qualityScore, 0) / results.length
    const totalIssues = results.reduce((sum, r) => sum + r.issues.length, 0)

    console.log(`平均一致性分数: ${avgConsistency.toFixed(1)}`)
    console.log(`平均意图保持度: ${avgIntentPreservation.toFixed(1)}%`)
    console.log(`平均质量分数: ${avgQuality.toFixed(1)}`)
    console.log(`发现问题总数: ${totalIssues}`)

    console.log('')
    console.log('🎯 总体评估:')
    if (avgConsistency >= 80 && avgIntentPreservation >= 70) {
      console.log('✅ 优化效果良好，一致性控制得当')
    } else if (avgConsistency >= 70 && avgIntentPreservation >= 60) {
      console.log('⚠️  优化效果尚可，但存在改进空间')
    } else {
      console.log('❌ 优化过度，严重影响一致性和意图保持')
    }

    console.log('')
    console.log('🔧 关键改进建议:')
    if (avgConsistency < 80) {
      console.log('- 加强风格一致性控制')
    }
    if (avgIntentPreservation < 70) {
      console.log('- 提高原始关键词保留率')
    }
    if (totalIssues > results.length * 2) {
      console.log('- 简化优化逻辑，避免过度复杂化')
    }
  }

  /**
   * 生成测试报告
   */
  generateReport(results: TestResult[]): string {
    const report = [
      '# 提示词优化一致性测试报告',
      '',
      `测试时间: ${new Date().toLocaleString()}`,
      `测试案例数: ${results.length}`,
      '',
      '## 测试结果概览',
      '',
      `平均一致性分数: ${(results.reduce((sum, r) => sum + r.consistencyScore, 0) / results.length).toFixed(1)}`,
      `平均意图保持度: ${(results.reduce((sum, r) => sum + r.intentPreservation, 0) / results.length).toFixed(1)}%`,
      `平均质量分数: ${(results.reduce((sum, r) => sum + r.qualityScore, 0) / results.length).toFixed(1)}`,
      `发现问题总数: ${results.reduce((sum, r) => sum + r.issues.length, 0)}`,
      '',
      '## 详细结果',
      ''
    ]

    results.forEach(result => {
      report.push(`### ${result.testCase}`)
      report.push('')
      report.push(`**原始提示词**: ${result.originalPrompt}`)
      report.push(`**优化提示词**: ${result.optimizedPrompt}`)
      report.push(`**质量分数**: ${result.qualityScore}`)
      report.push(`**一致性分数**: ${result.consistencyScore}`)
      report.push(`**意图保持度**: ${result.intentPreservation}%`)
      
      if (result.issues.length > 0) {
        report.push('')
        report.push('**发现问题**:')
        result.issues.forEach(issue => {
          report.push(`- ${issue}`)
        })
      }
      
      if (result.recommendations.length > 0) {
        report.push('')
        report.push('**改进建议**:')
        result.recommendations.forEach(rec => {
          report.push(`- ${rec}`)
        })
      }
      
      report.push('')
      report.push('---')
      report.push('')
    })

    return report.join('\n')
  }
}

// 导出便捷函数
export function runPromptConsistencyTest(): TestResult[] {
  const tester = new PromptConsistencyTester()
  return tester.runAllTests()
}

export function generateConsistencyReport(results: TestResult[]): string {
  const tester = new PromptConsistencyTester()
  return tester.generateReport(results)
}