import React, { useEffect, useRef, useState } from 'react';
import {
    Modal, View, Text, StyleSheet, TouchableOpacity, Animated,
    NativeSyntheticEvent, NativeScrollEvent, ScrollView,
} from 'react-native';
import { COLORS, SPACING, FONT_SIZES, FONT_WEIGHTS, BORDER_RADIUS } from '../../constants/theme';

interface TimePickerSheetProps {
    visible: boolean;
    title: string;
    value: string; // HH:mm (24-hour, storage format)
    onSelect: (value: string) => void;
    onClose: () => void;
}

const pad = (n: number) => String(n).padStart(2, '0');

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1); // 1-12
const MINUTES = Array.from({ length: 60 }, (_, i) => i); // 0-59
const PERIODS: ('AM' | 'PM')[] = ['AM', 'PM'];

const parseValue = (value: string) => {
    const [h24, m] = (value || '09:00').split(':').map(Number);
    const period: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
    const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return { hour: hour12, minute: m || 0, period };
};

const toStorageValue = (hour: number, minute: number, period: 'AM' | 'PM') => {
    let h24 = hour % 12;
    if (period === 'PM') h24 += 12;
    return `${pad(h24)}:${pad(minute)}`;
};

/** Formats a stored "HH:mm" (24-hour) value as a 12-hour AM/PM label, e.g. "09:00" -> "9:00 AM". */
export const formatTime12h = (value?: string) => {
    if (!value) return '--:--';
    const { hour, minute, period } = parseValue(value);
    return `${hour}:${pad(minute)} ${period}`;
};

const ITEM_HEIGHT = 44;
const VISIBLE_ITEMS = 5;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ITEMS;
const PADDING = (WHEEL_HEIGHT - ITEM_HEIGHT) / 2;

// The item list is repeated this many times (an odd number, so there's a true middle
// copy) and, once a scroll settles, silently re-centered back into that middle copy —
// so scrolling past either end wraps around into more of the same list instead of
// hitting a hard stop.
const LOOP_REPEATS = 3;
const MIDDLE_COPY = Math.floor(LOOP_REPEATS / 2);

/**
 * A real scrolling/snapping, infinitely-wrapping wheel picker built entirely on
 * RN's built-in ScrollView + Animated — no native picker dependency, so no
 * native rebuild is required to use it.
 */
const WheelColumn = <T extends string | number>({
    items, selected, onChange, formatItem, loop = true,
}: { items: T[]; selected: T; onChange: (item: T) => void; formatItem: (item: T) => string; loop?: boolean }) => {
    const scrollRef = useRef<ScrollView>(null);
    const scrollY = useRef(new Animated.Value(0)).current;
    const baseLength = items.length;
    const repeats = loop ? LOOP_REPEATS : 1;
    const middleCopy = loop ? MIDDLE_COPY : 0;
    const loopedItems = React.useMemo(
        () => Array.from({ length: repeats }, () => items).flat(),
        [items, repeats]
    );
    const selectedIndex = Math.max(0, items.indexOf(selected));

    const scrollToLoopedIndex = (loopedIndex: number, animated: boolean) => {
        scrollRef.current?.scrollTo({ y: loopedIndex * ITEM_HEIGHT, animated });
        if (!animated) scrollY.setValue(loopedIndex * ITEM_HEIGHT);
    };

    useEffect(() => {
        // Jump to the selected item in the middle copy without animating, whenever it
        // changes externally (sheet re-opened with a different stored value).
        scrollToLoopedIndex(middleCopy * baseLength + selectedIndex, false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedIndex]);

    const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        const rawIndex = Math.round(e.nativeEvent.contentOffset.y / ITEM_HEIGHT);
        const indexInBase = ((rawIndex % baseLength) + baseLength) % baseLength;
        onChange(items[indexInBase]);

        if (!loop) return;

        // Drifted into the first or last copy — snap back to the equivalent spot in
        // the middle copy so there's always room to keep wrapping in either direction.
        const copy = Math.floor(rawIndex / baseLength);
        if (copy <= 0 || copy >= repeats - 1) {
            requestAnimationFrame(() => {
                scrollToLoopedIndex(middleCopy * baseLength + indexInBase, false);
            });
        }
    };

    return (
        <View style={styles.column}>
            <View pointerEvents="none" style={styles.selectionHighlight} />
            <Animated.ScrollView
                ref={scrollRef}
                showsVerticalScrollIndicator={false}
                snapToInterval={ITEM_HEIGHT}
                decelerationRate="fast"
                contentContainerStyle={{ paddingVertical: PADDING }}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
                onMomentumScrollEnd={handleMomentumEnd}
            >
                {loopedItems.map((item, loopedIndex) => {
                    const inputRange = [(loopedIndex - 2) * ITEM_HEIGHT, loopedIndex * ITEM_HEIGHT, (loopedIndex + 2) * ITEM_HEIGHT];
                    const opacity = scrollY.interpolate({ inputRange, outputRange: [0.3, 1, 0.3], extrapolate: 'clamp' });
                    const scale = scrollY.interpolate({ inputRange, outputRange: [0.82, 1, 0.82], extrapolate: 'clamp' });
                    return (
                        <TouchableOpacity key={loopedIndex} activeOpacity={0.6} onPress={() => scrollToLoopedIndex(loopedIndex, true)}>
                            <Animated.View style={[styles.columnItem, { opacity, transform: [{ scale }] }]}>
                                <Text style={styles.columnItemText}>{formatItem(item)}</Text>
                            </Animated.View>
                        </TouchableOpacity>
                    );
                })}
            </Animated.ScrollView>
        </View>
    );
};

export const TimePickerSheet = ({ visible, title, value, onSelect, onClose }: TimePickerSheetProps) => {
    const [hour, setHour] = useState(9);
    const [minute, setMinute] = useState(0);
    const [period, setPeriod] = useState<'AM' | 'PM'>('AM');

    useEffect(() => {
        if (visible) {
            const parsed = parseValue(value);
            setHour(parsed.hour);
            setMinute(parsed.minute);
            setPeriod(parsed.period);
        }
    }, [visible, value]);

    const handleDone = () => {
        onSelect(toStorageValue(hour, minute, period));
        onClose();
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
                <TouchableOpacity activeOpacity={1} style={styles.sheet}>
                    <View style={styles.handle} />
                    <Text style={styles.title}>{title}</Text>

                    <View style={styles.columnsRow}>
                        <WheelColumn items={HOURS} selected={hour} onChange={setHour} formatItem={h => String(h)} />
                        <Text style={styles.colon}>:</Text>
                        <WheelColumn items={MINUTES} selected={minute} onChange={setMinute} formatItem={m => pad(m)} />
                        <WheelColumn items={PERIODS} selected={period} onChange={setPeriod} formatItem={p => p} loop={false} />
                    </View>

                    <TouchableOpacity style={styles.doneBtn} onPress={handleDone}>
                        <Text style={styles.doneText}>Done</Text>
                    </TouchableOpacity>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.sm,
        paddingBottom: SPACING.xl,
    },
    handle: {
        width: 36,
        height: 4,
        borderRadius: 2,
        backgroundColor: COLORS.slate[200],
        alignSelf: 'center',
        marginBottom: SPACING.md,
    },
    title: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
        marginBottom: SPACING.sm,
        textAlign: 'center',
    },
    columnsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: WHEEL_HEIGHT,
    },
    column: {
        width: 72,
        height: WHEEL_HEIGHT,
    },
    selectionHighlight: {
        position: 'absolute',
        top: PADDING,
        left: 4,
        right: 4,
        height: ITEM_HEIGHT,
        borderRadius: BORDER_RADIUS.sm,
        backgroundColor: COLORS.primaryLight,
    },
    colon: {
        fontSize: FONT_SIZES.xl,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[400],
        marginHorizontal: 4,
    },
    columnItem: {
        height: ITEM_HEIGHT,
        alignItems: 'center',
        justifyContent: 'center',
    },
    columnItemText: {
        fontSize: FONT_SIZES.lg,
        fontWeight: FONT_WEIGHTS.bold,
        color: COLORS.slate[900],
    },
    doneBtn: {
        marginTop: SPACING.md,
        height: 48,
        borderRadius: BORDER_RADIUS.full,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    doneText: {
        color: COLORS.white,
        fontSize: FONT_SIZES.md,
        fontWeight: FONT_WEIGHTS.bold,
    },
});
