import CompaniesTable from '../components/data-table/table'

export default function Home() {
  return (
    <main className="container mx-auto max-w-5xl p-8">
      <h1 className="mb-8 font-semibold text-2xl">Throxy Ingester</h1>
      <CompaniesTable />
    </main>
  )
}
