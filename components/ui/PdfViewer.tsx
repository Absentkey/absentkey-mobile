/**
 * Inline PDF viewer with horizontal paging, crossfade transitions,
 * and an animated dot/page indicator.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, Text, View } from 'react-native';
import Pdf, { type PdfRef } from 'react-native-pdf';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

const PRIMARY = '#1E3A5F';
const MUTED = '#D1D5DB';
const FADE_MS = 120;
const MAX_DOTS = 10;

function Dot({ active, onPress }: { active: boolean; onPress: () => void }) {
    const anim = useRef(new Animated.Value(active ? 1 : 0)).current;

    useEffect(() => {
        Animated.spring(anim, { toValue: active ? 1 : 0, useNativeDriver: true, tension: 300, friction: 20 }).start();
    }, [active, anim]);

    return (
        <Pressable onPress={onPress} hitSlop={8}>
            <Animated.View
                style={{
                    width: 6, height: 6, borderRadius: 4, backgroundColor: PRIMARY,
                    transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.33] }) }],
                    opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
                }}
            />
        </Pressable>
    );
}

function Arrow({ direction, enabled, onPress }: { direction: 'back' | 'forward'; enabled: boolean; onPress: () => void }) {
    return (
        <Pressable onPress={onPress} hitSlop={12} disabled={!enabled}>
            <Ionicons name={`chevron-${direction}`} size={16} color={enabled ? PRIMARY : MUTED} />
        </Pressable>
    );
}

interface PdfViewerProps {
    fileUri: string;
    onError?: () => void;
}

export function PdfViewer({ fileUri, onError }: PdfViewerProps) {
    const { t } = useTranslation();
    const [page, setPage] = useState(1);
    const [pages, setPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    const pdfRef = useRef<PdfRef>(null);
    const fade = useRef(new Animated.Value(1)).current;
    const busy = useRef(false);

    const goTo = useCallback((target: number) => {
        if (target < 1 || target > pages || target === page || busy.current) return;
        busy.current = true;

        Animated.timing(fade, { toValue: 0, duration: FADE_MS, useNativeDriver: true }).start(() => {
            pdfRef.current?.setPage(target);
            Animated.timing(fade, { toValue: 1, duration: FADE_MS, useNativeDriver: true }).start(() => {
                busy.current = false;
            });
        });
    }, [pages, page, fade]);

    if (failed) return null;

    const useDots = pages <= MAX_DOTS;

    return (
        <View className="w-full">
            <Animated.View className="bg-gray-100 rounded-xl overflow-hidden" style={{ height: 450, opacity: fade }}>
                {loading && (
                    <View className="absolute inset-0 items-center justify-center z-10">
                        <ActivityIndicator size="small" color={PRIMARY} />
                    </View>
                )}
                <Pdf
                    ref={pdfRef}
                    source={{ uri: fileUri, cache: false }}
                    onLoadComplete={(n) => { setPages(n); setLoading(false); }}
                    onPageChanged={(p) => setPage(p)}
                    onError={() => { setFailed(true); onError?.(); }}
                    horizontal
                    enablePaging
                    style={{ flex: 1 }}
                />
            </Animated.View>

            {pages >= 1 && (
                <View className="flex-row items-center justify-center mt-3 gap-2">
                    <Arrow direction="back" enabled={page > 1} onPress={() => goTo(page - 1)} />
                    {useDots ? (
                        Array.from({ length: pages }, (_, i) => (
                            <Dot key={i} active={i + 1 === page} onPress={() => goTo(i + 1)} />
                        ))
                    ) : (
                        <Text className="text-xs text-text-muted">
                            {t('secrets.pdfPage', { current: page, total: pages })}
                        </Text>
                    )}
                    <Arrow direction="forward" enabled={page < pages} onPress={() => goTo(page + 1)} />
                </View>
            )}
        </View>
    );
}
