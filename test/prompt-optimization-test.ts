// 测试优化后的中英文提示词处理逻辑
import { translateForAI } from '../lib/translate';
import { buildFullPrompt } from '../lib/api';

async function testPromptOptimization() {
  console.log('🧪 开始测试提示词优化功能...\n');

  // 测试用例
  const testCases = [
    {
      name: '纯中文角色提示',
      prompt: '法师角色，银色长发，施法动作，专注表情，森林环境，数字艺术风格',
      assetType: 'character' as const,
      style: 'fantasy' as const
    },
    {
      name: '中英混合场景提示',
      prompt: '奇幻森林场景，magical atmosphere，发光植物，ancient trees，数字艺术',
      assetType: 'environment' as const,
      style: 'fantasy' as const
    },
    {
      name: '纯英文道具提示',
      prompt: 'crystal sword, glowing blade, fantasy weapon, detailed texture',
      assetType: 'item' as const,
      style: 'realistic' as const
    },
    {
      name: 'UI元素提示',
      prompt: '游戏按钮，战斗图标，红色徽章，简洁设计',
      assetType: 'ui' as const,
      style: 'pixel' as const
    }
  ];

  for (const testCase of testCases) {
    console.log(`\n📋 测试案例: ${testCase.name}`);
    console.log(`📝 原始提示: ${testCase.prompt}`);
    
    try {
      // 测试translateForAI函数
      console.log('\n🔄 测试AI翻译函数...');
      const translationResult = await translateForAI(testCase.prompt);
      
      console.log('✅ 翻译结果:');
      console.log(`  - 是否翻译: ${translationResult.wasTranslated}`);
      console.log(`  - 翻译文本: ${translationResult.translatedText}`);
      console.log(`  - 增强词数量: ${translationResult.enhancement.length}`);
      console.log(`  - 成功状态: ${translationResult.success}`);
      
      // 测试buildFullPrompt函数
      console.log('\n🏗️ 测试完整提示词构建...');
      const fullPromptResult = buildFullPrompt(testCase.prompt, {
        assetType: testCase.assetType,
        style: testCase.style,
        width: 512,
        height: 512
      });
      
      console.log('✅ 完整提示词构建结果:');
      console.log(`  - 最终提示词长度: ${fullPromptResult.length}`);
      console.log(`  - 包含关键词: ${fullPromptResult.includes('game') || fullPromptResult.includes('quality')}`);
      
    } catch (error) {
      console.error(`❌ 测试失败: ${error}`);
    }
    
    console.log('\n' + '='.repeat(80));
  }

  console.log('\n🎉 所有测试完成！');
}

// 运行测试
testPromptOptimization().catch(console.error);