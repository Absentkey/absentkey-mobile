import { SkeletonBox } from '@/components/ui/SkeletonBox';
import { View } from 'react-native';

function SkeletonCard() {
    return (
        <View className="bg-white rounded-lg mb-2 shadow-lg overflow-hidden">
            <View className="absolute left-0 top-0 bottom-0 w-1 bg-gray-200" />
            <View className="p-4 pl-5">
                <SkeletonBox className="h-6 rounded w-3/4" />
                <View className="flex-row items-center justify-between mt-3">
                    <SkeletonBox className="h-4 rounded w-20" />
                    <SkeletonBox className="h-4 rounded w-16" />
                </View>
            </View>
        </View>
    );
}

function SkeletonSearch() {
    return (
        <View className="mb-4">
            <SkeletonBox className="h-12 rounded-xl" />
        </View>
    );
}

export function SecretsListSkeleton() {
    return (
        <View className="p-4">
            <SkeletonSearch />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
        </View>
    );
}
