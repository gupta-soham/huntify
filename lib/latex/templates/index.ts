/**
 * LaTeX Templates
 * 
 * This file provides access to LaTeX resume templates.
 */

import fs from 'fs/promises';
import path from 'path';

/**
 * Get the default LaTeX resume template
 * @returns Promise with the default template content
 */
export async function getDefaultTemplate(): Promise<string> {
    try {
        const templatePath = path.join(process.cwd(), 'lib', 'latex', 'templates', 'default.tex');
        return await fs.readFile(templatePath, 'utf-8');
    } catch (error) {
        console.error('Error reading default template:', error);
        throw new Error('Default template not found. Please ensure default.tex exists in lib/latex/templates/');
    }
}

/**
 * Get a template by name
 * @param name Template name
 * @returns Promise with the template content
 */
export async function getTemplate(name: string): Promise<string> {
    try {
        const templatePath = path.join(process.cwd(), 'lib', 'latex', 'templates', `${name}.tex`);
        return await fs.readFile(templatePath, 'utf-8');
    } catch (error) {
        console.error(`Error reading template ${name}:`, error);
        // Fallback to default template
        return getDefaultTemplate();
    }
}

/**
 * Get all available template names by scanning the templates directory
 * @returns Promise with array of template names (without .tex extension)
 */
export async function getAvailableTemplates(): Promise<string[]> {
    try {
        const templatesDir = path.join(process.cwd(), 'lib', 'latex', 'templates');
        const files = await fs.readdir(templatesDir);
        return files
            .filter(file => file.endsWith('.tex'))
            .map(file => file.replace('.tex', ''));
    } catch (error) {
        console.error('Error reading templates directory:', error);
        return ['default']; // Return at least default template
    }
}

