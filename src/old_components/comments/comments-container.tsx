import { connectDatabase, getAllDocuments } from '@/utils/mongodb-utils';
import Comments from './comments';

interface Props {
  destinationSlug: string;
  countrySlug: string;
  lng: string;
}

const getComments = async (countrySlug: string, destinationSlug: string) => {
  try {
    const client = await connectDatabase();
    const comments = await getAllDocuments(
      client,
      'comments',
      {
        countrySlug: countrySlug,
        destinationSlug: destinationSlug,
      },
      { _id: -1 }
    );
    client.close();
    return comments;
  } catch (error) {
    // At build time, don't fail the deploy: render without comments; ISR fills them in later.
    // At runtime (ISR), rethrow so Next keeps serving the last good page instead of an empty list.
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw error;
    console.error('Failed to fetch comments from MongoDB:', error);
    return [];
  }
};

const CommentsContainer: React.FC<Props> = async (props) => {
  const { destinationSlug, countrySlug, lng } = props;
  const comments = await getComments(countrySlug, destinationSlug);

  return <Comments destinationSlug={destinationSlug} countrySlug={countrySlug} lng={lng} initialComments={comments} />;
};

export default CommentsContainer;
