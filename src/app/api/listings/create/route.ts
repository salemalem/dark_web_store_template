import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    const title = formData.get('title') as string
    const category_id = formData.get('category_id') as string
    const price = parseFloat(formData.get('price') as string)
    const currency = formData.get('currency') as string
    const location = formData.get('location') as string
    const description = formData.get('description') as string
    const contact_method = formData.get('contact_method') as string

    if (!title || !category_id || !description || !contact_method) {
      return new NextResponse(
        `<html>
          <body>
            <h1>Error: Missing Required Fields</h1>
            <p>Please fill in all required fields.</p>
            <p><a href="/post">Go Back</a></p>
          </body>
        </html>`,
        {
          status: 400,
          headers: { 'Content-Type': 'text/html' },
        }
      )
    }

    return new NextResponse(
      `<html>
        <body>
          <h1>Success!</h1>
          <p>Your listing has been received.</p>
          <p><strong>Note:</strong> Database integration with PostgreSQL and Prisma is coming soon.</p>
          <h2>Your Listing Details:</h2>
          <ul>
            <li><strong>Title:</strong> ${title}</li>
            <li><strong>Price:</strong> ${price} ${currency}</li>
            <li><strong>Location:</strong> ${location || 'Not specified'}</li>
            <li><strong>Description:</strong> ${description}</li>
            <li><strong>Contact:</strong> ${contact_method}</li>
          </ul>
          <p><a href="/">Back to Marketplace</a></p>
        </body>
      </html>`,
      {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      }
    )
  } catch (error) {
    return new NextResponse(
      `<html>
        <body>
          <h1>Server Error</h1>
          <p>An unexpected error occurred. Please try again.</p>
          <p><a href="/post">Go Back</a></p>
        </body>
      </html>`,
      {
        status: 500,
        headers: { 'Content-Type': 'text/html' },
      }
    )
  }
}
