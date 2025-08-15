/**
 * LaTeX Processing Library
 * 
 * This library provides LaTeX resume processing functionality without PDF compilation.
 */

// Export the optimizer
export { latexOptimizer, LaTeXOptimizer } from './optimizer';
export type { OptimizationOptions, OptimizationResult, OptimizationSuggestion } from './optimizer';

// Export template functions
export { getDefaultTemplate, getTemplate, getAvailableTemplates } from './templates';