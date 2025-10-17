import VideoPlayer from '../components/VideoPlayer'

export default function Home() {
  return (
    <div className="min-h-screen p-8 bg-gray-100 dark:bg-gray-900">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800 dark:text-white">
          Video.js Player Demo
        </h1>

        <div className="mb-6">
          <VideoPlayer
            src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
            width={800}
            height={450}
          />
        </div>
      </div>
    </div>
  )
}
