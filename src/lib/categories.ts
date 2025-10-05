import categoriesData from '../../data/categories.json'

export interface Category {
  id: string
  name: string
}

export function getCategories(): Category[] {
  return categoriesData
}

export function getCategoryById(id: string): Category | undefined {
  return categoriesData.find(cat => cat.id === id)
}

export function getCategoryByName(name: string): Category | undefined {
  return categoriesData.find(cat => cat.name === name)
}
