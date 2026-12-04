import type { IconKey } from './icons';

export type BranchThemeKey = 'earth' | 'climate' | 'river' | 'bio' | 'sea' | 'apply';

export interface NodeStat {
  label: string;
  value: string;
}

export interface MindmapNodeData {
  id: string;
  title: string;
  subtitle?: string;
  shortLabel?: string;
  side?: 'left' | 'right';
  icon?: IconKey;
  themeKey?: BranchThemeKey;
  expanded?: boolean;
  details?: string[];
  stats?: NodeStat[];
  quiz?: string;
  children?: MindmapNodeData[];
}

export interface QuizCard {
  nodeId: string;
  branchTitle: string;
  themeKey: BranchThemeKey | 'root';
  question: string;
  hints: string[];
}

export const BRANCH_META: Record<
  BranchThemeKey,
  { cssColor: string; cssSoft: string; cssInk: string; label: string }
> = {
  earth: {
    cssColor: 'var(--branch-earth)',
    cssSoft: 'var(--branch-earth-soft)',
    cssInk: 'var(--branch-earth-ink)',
    label: 'Địa hình & Đất',
  },
  climate: {
    cssColor: 'var(--branch-climate)',
    cssSoft: 'var(--branch-climate-soft)',
    cssInk: 'var(--branch-climate-ink)',
    label: 'Khí hậu',
  },
  river: {
    cssColor: 'var(--branch-river)',
    cssSoft: 'var(--branch-river-soft)',
    cssInk: 'var(--branch-river-ink)',
    label: 'Sông ngòi',
  },
  bio: {
    cssColor: 'var(--branch-bio)',
    cssSoft: 'var(--branch-bio-soft)',
    cssInk: 'var(--branch-bio-ink)',
    label: 'Sinh vật',
  },
  sea: {
    cssColor: 'var(--branch-sea)',
    cssSoft: 'var(--branch-sea-soft)',
    cssInk: 'var(--branch-sea-ink)',
    label: 'Biển & Đảo',
  },
  apply: {
    cssColor: 'var(--branch-apply)',
    cssSoft: 'var(--branch-apply-soft)',
    cssInk: 'var(--branch-apply-ink)',
    label: 'Vận dụng',
  },
};

// Complete factual dataset preserved from GDĐP Lớp 8 — Tỉnh Cà Mau
export const MINDMAP_DATA: MindmapNodeData = {
  id: 'root',
  title: 'Đặc điểm tự nhiên tỉnh Cà Mau',
  subtitle: 'GDĐP Lớp 8, cực Nam Tổ quốc',
  icon: 'compass',
  expanded: true,
  details: [
    'Cà Mau là tỉnh cực Nam của Tổ quốc, thuộc phần tận cùng Đồng bằng sông Cửu Long, có vị trí địa lý đặc biệt với ba mặt giáp biển (Biển Đông và Biển Tây – Vịnh Thái Lan).',
    'Từ ngày 01/07/2025 (theo Nghị quyết 202/2025/QH15), tỉnh Bạc Liêu hợp nhất vào tỉnh Cà Mau, giúp mở rộng không gian đồng bằng, dải ven Biển Đông và tiềm năng kinh tế biển – năng lượng tái tạo.',
    'Sơ đồ tổng hợp trọn vẹn 6 mảng kiến thức trọng tâm trong chương trình Giáo dục địa phương lớp 8: Địa hình & Đất, Khí hậu, Sông ngòi & Thủy triều, Sinh vật, Biển & Hải đảo, và Đánh giá vận dụng.',
  ],
  stats: [
    { label: 'Độ cao trung bình', value: '0,5 – 1,5 m' },
    { label: 'Nhiệt độ trung bình', value: '26,5 – 27,1°C' },
    { label: 'Khu DTSQ Thế giới', value: '371.506 ha' },
  ],
  quiz: 'Vì sao vị trí cực Nam với hai mặt giáp biển lại tạo nên bản sắc tự nhiên độc đáo cho tỉnh Cà Mau?',
  children: [
    // ==================== NHÁNH 1 (TRÁI) ====================
    {
      id: 'b1',
      side: 'left',
      title: '1. Địa hình, Đồng bằng & Đất đai',
      shortLabel: '1. Địa hình & Đất',
      icon: 'terrain',
      themeKey: 'earth',
      expanded: true,
      details: [
        'Đồng bằng châu thổ trẻ, thấp và bằng phẳng, chịu chi phối mạnh của thủy triều hai vùng biển.',
        'Cấu trúc thổ nhưỡng chủ đạo là đất phèn và đất mặn hình thành trên nền trầm tích phù sa sông – biển (riêng hai nhóm này chiếm tới 91,41% diện tích vùng lõi bán đảo).',
      ],
      quiz: 'Vì sao đất phèn và đất mặn lại chiếm diện tích lớn nhất tại tỉnh Cà Mau?',
      children: [
        {
          id: 'b1-1',
          title: 'Địa hình & Đồng bằng',
          icon: 'map',
          expanded: false,
          details: [
            'Đồng bằng châu thổ trẻ, rất thấp và bằng phẳng, cao trình trung bình chỉ 0,5 – 1,5 m so với mực nước biển.',
            'Địa hình thấp dần theo hướng từ Bắc xuống Nam và từ Đông Bắc xuống Tây Nam; giữa bán đảo tồn tại vùng trũng nội địa ngập nước quanh năm (U Minh Hạ).',
            'Bờ biển diễn ra song song hai quá trình: bồi tụ lấn biển mạnh tại Mũi Cà Mau và xói lở ở nhiều đoạn ven Biển Đông, Biển Tây.',
            'Có các dải giồng cát ven Biển Đông và cụm đảo đá magma nhô lên ngoài khơi (Hòn Khoai, Hòn Chuối, Hòn Đá Bạc).',
            'Cập nhật hành chính: Từ 01/07/2025 (NQ 202/2025/QH15), hợp nhất Bạc Liêu vào Cà Mau giúp mở rộng không gian đồng bằng và dải đất ven Biển Đông.',
          ],
          stats: [
            { label: 'Độ cao trung bình', value: '0,5 – 1,5 m' },
            { label: 'Vùng trũng tiêu biểu', value: 'U Minh Hạ' },
          ],
          children: [
            {
              id: 'b1-1-1',
              title: 'Đồng bằng trẻ, thấp & phẳng (TB 0,5 – 1,5 m)',
              details: [
                'Hình thành do quá trình bồi tụ phù sa trẻ kéo dài nhiều năm ở tận cùng ĐBSCL.',
                'Do cao trình thấp (0,5 – 1,5 m) và giáp biển, nhiều vùng ven biển thường xuyên bị ngập theo thủy triều.',
              ],
            },
            {
              id: 'b1-1-2',
              title: 'Thấp dần Bắc đến Nam; vùng trũng U Minh Hạ',
              details: [
                'Địa hình nghiêng nhẹ từ Bắc xuống Nam và từ Đông Bắc xuống Tây Nam.',
                'Trung tâm bán đảo có các vùng trũng mang dấu tích lòng sông cổ đọng nước quanh năm tạo thành đầm lầy, tiêu biểu là vùng trũng U Minh Hạ.',
              ],
            },
            {
              id: 'b1-1-3',
              title: 'Bờ biển bồi tụ (Mũi Cà Mau) & xói lở song song',
              details: [
                'Khu vực Mũi Cà Mau hằng năm được phù sa bồi tụ tạo nên các bãi bồi mới lấn ra biển.',
                'Song song đó, nhiều đoạn bờ biển ở cả phía Biển Đông và Biển Tây chịu tác động xói lở mạnh do sóng và nước biển dâng.',
              ],
            },
            {
              id: 'b1-1-4',
              title: 'Giồng cát ven Biển Đông & cụm đảo đá magma',
              details: [
                'Các dải giồng cát cổ chạy song song bờ biển, đặc biệt rõ nét ở dải ven Biển Đông phía Đông Bắc (sau hợp nhất Bạc Liêu từ 01/07/2025 theo NQ 202/2025/QH15).',
                'Ngoài khơi có các cụm đảo đá magma cứng nhô lên như Hòn Khoai, Hòn Chuối, Hòn Đá Bạc, Hòn Buông.',
              ],
            },
          ],
        },
        {
          id: 'b1-2',
          title: '4 Nhóm đất đặc trưng',
          icon: 'soil',
          expanded: false,
          details: [
            'Đất đai Cà Mau được phân chia thành 4 nhóm chính phục vụ quy hoạch nông – lâm – ngư nghiệp bền vững.',
            'Riêng nhóm đất phèn (~50,77%) và đất mặn (~40,63%) chiếm hơn 91% diện tích tự nhiên vùng lõi bán đảo.',
          ],
          quiz: 'So sánh hướng sử dụng kinh tế giữa đất phù sa nhiễm mặn và đất phù sa nhiễm phèn ở Cà Mau.',
          children: [
            {
              id: 'b1-2-1',
              title: 'Đất phù sa (phù sa trẻ, bãi bồi ~15.488 ha)',
              details: [
                'Đất phù sa ngọt thuần túy chiếm tỷ lệ rất nhỏ (chỉ có cục bộ ở vùng ngọt hóa).',
                'Tiêu biểu là đất bãi bồi phù sa mới (~15.488 ha) tại Mũi Cà Mau (Ngọc Hiển) và cửa biển Cái Nước: đất trẻ, mềm nhão, giàu dinh dưỡng, ngập triều thường xuyên.',
                'Sử dụng: Trồng rừng ngập mặn tiên phong (mắm, đước) giữ đất lấn biển; nuôi nghêu, sò huyết.',
              ],
            },
            {
              id: 'b1-2-2',
              title: 'Đất phù sa nhiễm mặn (~40,63%, 215.135 ha)',
              details: [
                'Phân bố tập trung tại Đầm Dơi, Trần Văn Thời, Cái Nước, Phú Tân và kéo dài liên tục dọc dải ven Biển Đông.',
                'Đặc tính: Thành phần cơ giới nặng, chứa muối hòa tan nhưng không có phèn, độ phì khá tốt, mặn quanh năm.',
                'Sử dụng: Nuôi tôm chuyên canh, mô hình tôm – rừng, luân canh lúa – tôm, bảo vệ rừng phòng hộ và làm muối.',
              ],
            },
            {
              id: 'b1-2-3',
              title: 'Đất phù sa nhiễm phèn (~50,77%, 268.843 ha)',
              details: [
                'Chiếm diện tích lớn nhất tại Cà Mau, phân bố rộng ở Thới Bình, U Minh, Trần Văn Thời, Hồng Dân, Phước Long.',
                'Đặc tính: Đất chua, giàu vật liệu sinh phèn, dễ sinh độc tố khi khô hạn; vùng chuyển tiếp ven biển có đất phèn nhiễm mặn.',
                'Sử dụng: Trồng lúa mùa mưa, tràm, mía, khóm, chuối (vùng ngọt); phát triển mô hình lúa – tôm (vùng phèn – mặn).',
              ],
            },
            {
              id: 'b1-2-4',
              title: 'Các loại đất khác (Than bùn, Cát giồng, Đảo)',
              details: [
                'Đất than bùn (~8.000 ha): Dưới tán rừng tràm U Minh Hạ, rất giàu hữu cơ nhưng dễ cháy ngầm mùa khô, cần bảo tồn rừng tràm.',
                'Đất cát giồng: Dải hẹp song song bờ biển (Khai Long & ven Biển Đông), có mạch nước ngọt, thuận lợi trồng rau màu, dưa, đậu, cây ăn trái.',
                'Đất đỏ vàng trên đảo (Hòn Khoai, Hòn Chuối…) dành cho rừng phòng hộ hải đảo. Ngoài ra đất sông rạch chiếm >4%.',
              ],
            },
          ],
        },
      ],
    },

    // ==================== NHÁNH 2 (TRÁI) ====================
    {
      id: 'b2',
      side: 'left',
      title: '2. Khí hậu cận xích đạo gió mùa',
      shortLabel: '2. Khí hậu',
      icon: 'sun',
      themeKey: 'climate',
      expanded: true,
      details: [
        'Cà Mau nằm gần xích đạo và giáp hai vùng biển nên có khí hậu nhiệt đới gió mùa cận xích đạo điển hình.',
        'Nền nhiệt cao ổn định quanh năm, bức xạ dồi dào, độ ẩm lớn và phân hóa thành 2 mùa mưa – khô đối lập rõ rệt.',
      ],
      quiz: 'Tại sao đỉnh nhiệt độ trong năm của Cà Mau lại rơi vào tháng 4 chứ không phải giữa mùa hè (tháng 6 – 7)?',
      children: [
        {
          id: 'b2-1',
          title: 'Đặc trưng chung',
          icon: 'thermometer',
          expanded: false,
          details: [
            'Nhiệt độ trung bình năm cao và ổn định: 26,5 – 27,1°C; biên độ nhiệt năm rất nhỏ (2,7 – 2,9°C), gần như không có mùa đông lạnh.',
            'Số giờ nắng dồi dào (~2.200 – 2.269 giờ/năm), độ ẩm không khí trung bình cao (~85,6%).',
            'Ít chịu bão lớn đổ bộ trực tiếp nhưng thường xuất hiện giông sét, lốc xoáy cục bộ lúc giao mùa.',
            'Dải ven Biển Đông có tốc độ gió đều và mạnh, rất giàu tiềm năng phát triển điện gió.',
          ],
          stats: [
            { label: 'Nhiệt độ TB năm', value: '26,5 – 27,1°C' },
            { label: 'Giờ nắng / năm', value: '2.200 – 2.269 giờ' },
            { label: 'Độ ẩm trung bình', value: '85,6%' },
          ],
          children: [
            {
              id: 'b2-1-1',
              title: 'Nhiệt độ cao, ổn định (26,5 – 27,1°C; biên độ nhỏ)',
              details: [
                'Tháng nóng nhất là tháng 4 (TB 27,6 – 28,5°C), tháng mát nhất là tháng 1 (25,0 – 25,6°C).',
                'Biên độ nhiệt trung bình năm chỉ 2,7 – 2,9°C.',
              ],
            },
            {
              id: 'b2-1-2',
              title: 'Nắng dồi dào (~2.269 giờ/năm), độ ẩm cao (85,6%)',
              details: [
                'Tổng bức xạ và số giờ nắng rất cao, thuận lợi cho quang hợp cây trồng và nuôi trồng thủy sản.',
                'Lượng bốc hơi trung bình đạt khoảng 1.000 – 1.022 mm/năm.',
              ],
            },
            {
              id: 'b2-1-3',
              title: 'Ít bão trực tiếp; ven Biển Đông giàu điện gió',
              details: [
                'Ít bị bão lớn đổ bộ trực tiếp nhưng cần đề phòng giông sét, lốc xoáy cấp 7 – 8 vào thời điểm giao mùa.',
                'Khu vực ven Biển Đông phía Đông Bắc có chế độ gió ổn định, tạo lợi thế lớn cho điện gió.',
              ],
            },
          ],
        },
        {
          id: 'b2-2',
          title: 'Mùa mưa (Tháng 5 – Tháng 11)',
          icon: 'rain',
          expanded: false,
          details: [
            'Chịu tác động chủ đạo của gió mùa Tây Nam và gió Tây (1,8 – 4,5 m/s) mang hơi ẩm từ biển vào.',
            'Đóng góp hơn 90% lượng mưa cả năm (vùng lõi ~2.360 mm/năm, ~165 ngày mưa), tập trung đỉnh điểm tháng 7 – 10.',
            'Thuận lợi: Cung cấp nước ngọt quý giá để thau chua – rửa mặn, gieo cấy lúa mùa mưa và giữ ẩm rừng tràm.',
            'Khó khăn: Ngập úng cục bộ, giông lốc, làm giảm đột ngột độ mặn và pH trong vuông tôm.',
          ],
          children: [
            {
              id: 'b2-2-1',
              title: 'Gió Tây Nam; >90% lượng mưa năm (~2.360 mm)',
              details: [
                'Gió mùa Tây Nam và gió Tây thổi từ biển vào với vận tốc 1,8 – 4,5 m/s.',
                'Mưa thường xuất hiện buổi chiều tối kèm giông, cao điểm từ tháng 7 đến tháng 10 (330 – 357 mm/tháng).',
              ],
            },
            {
              id: 'b2-2-2',
              title: 'Thuận lợi: Rửa phèn – mặn, trồng lúa, giữ ẩm rừng',
              details: [
                'Do không có sông lớn từ thượng nguồn, nước mưa là nguồn ngọt hóa trực tiếp giúp thau chua, rửa mặn cho đất.',
                'Tạo điều kiện gieo cấy vụ lúa mùa mưa và phục hồi mực nước cho rừng tràm U Minh Hạ.',
              ],
            },
            {
              id: 'b2-2-3',
              title: 'Khó khăn: Ngập úng, giông lốc, giảm độ mặn tôm',
              details: [
                'Mưa lớn kết hợp triều cường gây ngập úng vùng trũng thấp.',
                'Lượng nước mưa lớn đột ngột làm giảm độ mặn và độ pH, dễ gây sốc cho tôm nuôi.',
              ],
            },
          ],
        },
        {
          id: 'b2-3',
          title: 'Mùa khô (Tháng 12 – Tháng 4)',
          icon: 'sun-dry',
          expanded: false,
          details: [
            'Chịu ảnh hưởng của gió mùa Đông Bắc và gió Đông; cuối mùa (T2 – T4) có gió Đông Nam khô nóng.',
            'Mưa rất ít (thấp nhất tháng 2 chỉ ~12,7 mm); nắng nóng nhất vào tháng 4 (TB 28,5°C), bốc hơi mạnh (~130 mm/tháng).',
            'Thuận lợi: Đi lại, du lịch sinh thái, phơi sấy thủy sản, làm muối ven Biển Đông.',
            'Khó khăn: Hạn hán, thiếu nước ngọt, xâm nhập mặn lấn sâu và nguy cơ cháy rừng than bùn U Minh Hạ.',
          ],
          children: [
            {
              id: 'b2-3-1',
              title: 'Gió Đông Bắc; mưa rất ít (T2 ~12,7 mm), nóng T4',
              details: [
                'Đầu mùa (T12 – T1) đêm khá mát mẻ; cuối mùa (T3 – T4) nắng nóng gắt nhất năm (ban ngày đạt 34 – 35°C).',
                'Lượng bốc hơi tăng mạnh lên gần 130 mm/tháng vào tháng 3 – 4.',
              ],
            },
            {
              id: 'b2-3-2',
              title: 'Thuận lợi: Du lịch, phơi sấy thủy sản, làm muối',
              details: [
                'Trời ít mây, nắng kéo dài thuận tiện cho giao thông, du lịch sinh thái và thu hoạch – chế biến thủy sản.',
                'Rất thuận lợi cho nghề làm muối truyền thống dọc ven Biển Đông.',
              ],
            },
            {
              id: 'b2-3-3',
              title: 'Khó khăn: Hạn mặn sâu & cháy rừng than bùn',
              details: [
                'Thiếu mưa kết hợp bốc hơi mạnh gây thiếu nước ngọt nội đồng và xâm nhập mặn sâu.',
                'Nguy cơ cháy rừng tràm trên đất than bùn tại U Minh Hạ luôn ở mức báo động cao.',
              ],
            },
          ],
        },
      ],
    },

    // ==================== NHÁNH 3 (TRÁI) ====================
    {
      id: 'b3',
      side: 'left',
      title: '3. Sông ngòi dày đặc & Thủy triều',
      shortLabel: '3. Sông ngòi',
      icon: 'waves',
      themeKey: 'river',
      expanded: true,
      details: [
        'Mạng lưới sông ngòi, kênh rạch chằng chịt bậc nhất cả nước (mật độ 3 – 4 km/km², chiếm >4% diện tích tự nhiên).',
        'Đặc trưng riêng biệt: không có dòng sông lớn từ thượng nguồn chảy qua mà chịu chi phối trực tiếp của thủy triều Biển Đông và Biển Tây.',
      ],
      quiz: 'Vì sao chế độ thủy triều Biển Đông và Biển Tây lại tạo nên hiện tượng “vùng giáp nước” độc đáo trên sông rạch Cà Mau?',
      children: [
        {
          id: 'b3-1',
          title: 'Mạng lưới sông rạch chằng chịt',
          icon: 'boat',
          expanded: false,
          details: [
            'Không có sông lớn từ thượng nguồn (sông Tiền, sông Hậu) chảy trực tiếp qua.',
            'Các sông đều ngắn, lòng sâu, cửa rộng kết hợp mạng lưới kênh đào nhân tạo (Quản Lộ – Phụng Hiệp, Chắc Băng…).',
            'Các dòng sông tiêu biểu: Sông Đốc, Sông Trệm, Sông Gành Hào, Sông Bảy Háp, Sông Cửa Lớn, Sông Cái Tàu.',
          ],
          children: [
            {
              id: 'b3-1-1',
              title: 'Không có sông thượng nguồn; kênh rạch >4% diện tích',
              details: [
                'Mật độ sông rạch đạt 3 – 4 km/km², len lỏi khắp các xã, ấp trong tỉnh.',
                'Hệ thống kênh đào nhân tạo giúp dẫn nước ngọt, tiêu phèn và kết nối giao thông toàn vùng.',
              ],
            },
            {
              id: 'b3-1-2',
              title: 'Sông Đốc, Sông Trệm, Sông Gành Hào & Bảy Háp',
              details: [
                'Sông Ông Đốc (Sông Đốc): Dòng sông lớn chảy ra cửa biển Sông Đốc sầm uất phía Biển Tây.',
                'Sông Trệm: Trục tiêu thoát nước, rửa phèn và vận chuyển lâm sản vùng U Minh – Thới Bình.',
                'Sông Gành Hào: Đổ ra Biển Đông, lòng sâu rộng, cấp nước mặn cho vùng nuôi tôm ven Biển Đông.',
                'Ngoài ra còn có Sông Bảy Háp, Sông Cửa Lớn, Sông Cái Tàu.',
              ],
            },
          ],
        },
        {
          id: 'b3-2',
          title: 'Chế độ thủy triều hai vùng biển',
          icon: 'tide',
          expanded: false,
          details: [
            'Cà Mau chịu ảnh hưởng đồng thời của hai chế độ thủy triều hoàn toàn khác nhau từ Biển Đông và Biển Tây.',
            'Sự gặp nhau của hai dòng triều tạo nên các “vùng giáp nước” giúp lưu thông dòng chảy và bồi lắng phù sa.',
          ],
          children: [
            {
              id: 'b3-2-1',
              title: 'Biển Đông: Bán nhật triều không đều (2,5 – 3,5 m)',
              details: [
                'Mỗi ngày nước lên xuống 2 lần với biên độ triều rất lớn (2,5 – 3,5 m).',
                'Dòng triều mạnh giúp thau rửa nguồn nước nhưng cũng dễ gây xói lở bờ sông, bờ biển.',
              ],
            },
            {
              id: 'b3-2-2',
              title: 'Biển Tây: Nhật triều không đều (0,5 – 1,0 m)',
              details: [
                'Thuộc Vịnh Thái Lan, mỗi ngày nước lên xuống 1 lần với biên độ triều nhỏ (0,5 – 1,0 m), sóng êm hơn.',
              ],
            },
            {
              id: 'b3-2-3',
              title: 'Vùng giáp nước giúp lưu thông & bồi lắng phù sa',
              details: [
                'Nơi giao thoa giữa hai chế độ triều tạo nên hiện tượng giáp nước, điều hòa dòng chảy nội đồng và hỗ trợ bồi lắng phù sa.',
              ],
            },
          ],
        },
        {
          id: 'b3-3',
          title: 'Vai trò kinh tế – đời sống',
          icon: 'anchor',
          expanded: false,
          details: [
            'Là mạng lưới giao thông đường thủy huyết mạch, chi phí thấp, kết nối vùng sâu với các đô thị và cửa biển.',
            'Giữ vai trò sống còn trong việc cấp – thoát nước, điều tiết mặn – ngọt cho sản xuất lúa – tôm và cung cấp thủy sản tự nhiên.',
          ],
        },
      ],
    },

    // ==================== NHÁNH 4 (PHẢI) ====================
    {
      id: 'b4',
      side: 'right',
      title: '4. Sinh vật đa dạng & phong phú',
      shortLabel: '4. Sinh vật',
      icon: 'trees',
      themeKey: 'bio',
      expanded: true,
      details: [
        'Nhờ sự giao thoa giữa môi trường mặn – lợ – ngọt và hải đảo, Cà Mau sở hữu hệ sinh vật phong phú bậc nhất Đồng bằng sông Cửu Long.',
        'Nòng cốt là Khu dự trữ sinh quyển thế giới Mũi Cà Mau (371.506 ha) và Khu bảo tồn Vườn chim Bạc Liêu.',
      ],
      quiz: 'Rừng ngập mặn (đước, mắm) và rừng tràm U Minh Hạ có vai trò gì đối với môi trường và sinh kế của người dân Cà Mau?',
      children: [
        {
          id: 'b4-1',
          title: 'Vùng lõi bảo tồn tiêu biểu',
          icon: 'shield',
          expanded: false,
          details: [
            'Khu dự trữ sinh quyển thế giới Mũi Cà Mau (rộng 371.506 ha), bao gồm Vườn quốc gia Mũi Cà Mau (Khu Ramsar thứ 5 của VN) và Vườn quốc gia U Minh Hạ.',
            'Khu bảo tồn loài – sinh cảnh Vườn chim Bạc Liêu ở dải ven Biển Đông phía Đông Bắc và cụm đảo Hòn Khoai.',
          ],
          children: [
            {
              id: 'b4-1-1',
              title: 'Khu DTSQ Thế giới Mũi Cà Mau (371.506 ha)',
              details: [
                'Gồm hai vùng lõi lớn là VQG Mũi Cà Mau (rừng ngập mặn ven biển) và VQG U Minh Hạ (rừng tràm trên đất than bùn).',
              ],
            },
            {
              id: 'b4-1-2',
              title: 'Khu bảo tồn Vườn chim Bạc Liêu & đảo Hòn Khoai',
              details: [
                'Vườn chim Bạc Liêu bảo tồn rừng ngập mặn hỗn giao lâu đời với hàng chục nghìn cá thể chim làm tổ quanh năm.',
                'Cụm đảo Hòn Khoai lưu giữ nhiều loài sinh vật đặc hữu quý hiếm của Việt Nam và thế giới.',
              ],
            },
          ],
        },
        {
          id: 'b4-2',
          title: 'Hệ thực vật (3 kiểu rừng đặc trưng)',
          icon: 'leaf',
          expanded: false,
          details: [
            'Thảm thực vật phân hóa rõ rệt theo độ mặn, nền đất và địa hình thành 3 kiểu rừng tiêu biểu: rừng ngập mặn, rừng tràm trên đất than bùn và rừng thường xanh hải đảo.',
          ],
          children: [
            {
              id: 'b4-2-1',
              title: 'Rừng ngập mặn (lớn nhất VN): Mắm, Đước đen, Vẹt…',
              details: [
                'VQG Mũi Cà Mau có 93 loài thực vật; Vườn chim Bạc Liêu có 184 loài rừng ngập mặn hỗn giao.',
                'Cây mắm đóng vai trò tiên phong giữ đất bãi bồi; cây đước đen là loài chủ lực tạo tán rừng dày; xen kẽ vẹt, sú, bần, chà là.',
              ],
            },
            {
              id: 'b4-2-2',
              title: 'Rừng tràm đất than bùn (VQG U Minh Hạ: 176 loài)',
              details: [
                'Cây tràm (Melaleuca cajuputi) chiếm ưu thế tuyệt đối trên nền đất phèn – than bùn ngập ngọt theo mùa.',
                'Tầng dưới tán có cỏ năn, sậy, choại, bồn bồn, bông súng và loài cộng sinh độc đáo kỳ nam kiến.',
              ],
            },
            {
              id: 'b4-2-3',
              title: 'Rừng thường xanh hải đảo (Hòn Khoai, Hòn Chuối…)',
              details: [
                'Phát triển trên cụm đảo đá magma ngoài khơi với nhiều loài cây gỗ lớn, gỗ vừa và cây dược liệu bản địa.',
              ],
            },
          ],
        },
        {
          id: 'b4-3',
          title: 'Hệ động vật giàu loài quý hiếm',
          icon: 'bird',
          expanded: false,
          details: [
            'Hội tụ đầy đủ động vật trên cạn, chim nước di cư quốc tế và nguồn lợi thủy hải sản ba vùng nước ngọt – lợ – mặn.',
          ],
          children: [
            {
              id: 'b4-3-1',
              title: 'Thú (36 loài, 17 quý hiếm): Đặc hữu Sóc Hòn Khoai',
              details: [
                'Tiêu biểu: khỉ đuôi dài, voọc bạc, rái cá, tê tê, nai, heo rừng.',
                'Đặc biệt có loài đặc hữu sóc Hòn Khoai (Callosciurus honkhoaiensis) chỉ tìm thấy duy nhất tại đảo Hòn Khoai.',
              ],
            },
            {
              id: 'b4-3-2',
              title: 'Chim di cư: Giang sen, Bồ nông chân xám, Cò nhạn',
              details: [
                'Vườn chim Bạc Liêu (101 loài), VQG U Minh Hạ (91 loài), VQG Mũi Cà Mau (74 loài).',
                'Nhiều loài quý hiếm trong Sách đỏ: giang sen, bồ nông chân xám, cò quắm đầu đen, quắm đen, cò nhạn.',
              ],
            },
            {
              id: 'b4-3-3',
              title: 'Bò sát & Lưỡng cư: Đặc hữu Tắc kè đuôi vàng',
              details: [
                'Phong phú với rùa ba gờ, rùa răng, kỳ đà hoa, trăn gấm, rắn hổ chúa.',
                'Đảo Hòn Khoai sở hữu loài bò sát đặc hữu nổi tiếng thế giới: tắc kè đuôi vàng (Cnemaspis psychedelica).',
              ],
            },
            {
              id: 'b4-3-4',
              title: 'Thủy hải sản: Cá đồng U Minh, Tôm, Cua Cà Mau',
              details: [
                'Nước ngọt (U Minh Hạ): 37 loài cá đồng (cá lóc, rô, trê vàng, sặc…) cùng quần thể ong mật tự nhiên tạo đặc sản mật ong rừng U Minh.',
                'Nước mặn – lợ: Tôm biển, cua biển Cà Mau, ba khía, cá thòi lòi, nghêu, sò huyết và gần trăm loài cá nước lợ.',
              ],
            },
          ],
        },
      ],
    },

    // ==================== NHÁNH 5 (PHẢI) ====================
    {
      id: 'b5',
      side: 'right',
      title: '5. Biển & Hải đảo',
      shortLabel: '5. Biển & Đảo',
      icon: 'island',
      themeKey: 'sea',
      expanded: true,
      details: [
        'Cà Mau là tỉnh duy nhất ở Việt Nam có ba mặt giáp biển (Biển Đông ở phía Đông – Đông Nam; Biển Tây – Vịnh Thái Lan ở phía Tây).',
        'Sở hữu ngư trường rộng lớn, hệ thống đảo tiền tiêu chiến lược và tiềm năng to lớn về kinh tế biển, năng lượng sạch.',
      ],
      quiz: 'Hệ thống đảo (như Hòn Khoai) và dải ven Biển Đông mang lại những lợi thế chiến lược nào cho tỉnh Cà Mau?',
      children: [
        {
          id: 'b5-1',
          title: 'Vị trí & Ngư trường trọng điểm',
          icon: 'fish',
          expanded: false,
          details: [
            'Tỉnh cực Nam tiếp giáp cả Biển Đông và Biển Tây (Vịnh Thái Lan) với đường bờ biển dài hàng trăm km.',
            'Thuộc ngư trường Tây Nam Bộ, một trong những ngư trường lớn và giàu trữ lượng hải sản (cá, tôm, mực, ghẹ) nhất cả nước.',
          ],
        },
        {
          id: 'b5-2',
          title: 'Đảo & Cửa biển trọng yếu',
          icon: 'anchor',
          expanded: false,
          details: [
            'Cụm đảo tiền tiêu: Hòn Khoai (vị trí chiến lược quốc phòng & tiềm năng cảng nước sâu), Hòn Chuối, Hòn Đá Bạc, Hòn Buông.',
            'Hệ thống cửa biển và cảng cá lớn: Sông Đốc, Gành Hào, Rạch Gốc, Khánh Hội, Nhà Mát.',
          ],
          children: [
            {
              id: 'b5-2-1',
              title: 'Cụm đảo: Hòn Khoai, Hòn Chuối, Hòn Đá Bạc',
              details: [
                'Hòn Khoai giữ vị trí tiền tiêu chiến lược trên tuyến hàng hải quốc tế, có tiềm năng phát triển cảng tổng hợp nước sâu.',
                'Hòn Đá Bạc, Hòn Chuối, Hòn Buông giàu giá trị lịch sử, quốc phòng và du lịch biển đảo.',
              ],
            },
            {
              id: 'b5-2-2',
              title: 'Cửa biển lớn: Sông Đốc, Gành Hào, Rạch Gốc…',
              details: [
                'Các cửa biển và cảng cá sầm uất như Sông Đốc, Gành Hào, Rạch Gốc, Khánh Hội, Nhà Mát là đầu mối khai thác và dịch vụ hậu cần nghề cá.',
              ],
            },
          ],
        },
        {
          id: 'b5-3',
          title: 'Kinh tế biển & Chủ quyền',
          icon: 'wind',
          expanded: false,
          details: [
            'Khai thác – chế biến thủy hải sản xuất khẩu và phát triển dịch vụ hậu cần nghề cá.',
            'Trung tâm năng lượng sạch: Điện gió ven biển và ngoài khơi phát triển mạnh dọc Biển Đông, kết hợp Cụm Khí – Điện – Đạm Cà Mau.',
            'Phát triển du lịch biển đảo cực Nam gắn liền với nhiệm vụ bảo vệ chủ quyền vùng biển Tây Nam của Tổ quốc.',
          ],
        },
      ],
    },

    // ==================== NHÁNH 6 (PHẢI) ====================
    {
      id: 'b6',
      side: 'right',
      title: '6. Đánh giá chung & Vận dụng (GDĐP 8)',
      shortLabel: '6. Vận dụng',
      icon: 'book',
      themeKey: 'apply',
      expanded: true,
      details: [
        'Tổng hợp các thuận lợi, thách thức từ điều kiện tự nhiên và định hướng thích ứng “thuận thiên” của tỉnh Cà Mau.',
        'Gắn kiến thức địa lý địa phương với trách nhiệm bảo vệ môi trường của học sinh lớp 8.',
      ],
      quiz: 'Là học sinh lớp 8 tại Cà Mau, em có thể thực hiện những hành động thiết thực nào hằng ngày để bảo vệ nguồn nước và rừng ngập mặn?',
      children: [
        {
          id: 'b6-1',
          title: 'Thuận lợi chủ yếu',
          icon: 'check-circle',
          expanded: false,
          details: [
            'Trung tâm nuôi trồng, khai thác và chế biến thủy sản hàng đầu cả nước với các mô hình sinh thái bền vững (lúa – tôm, tôm – rừng).',
            'Giàu tiềm năng phát triển du lịch sinh thái rừng ngập mặn, rừng tràm, biển đảo và năng lượng tái tạo (điện gió).',
          ],
        },
        {
          id: 'b6-2',
          title: 'Khó khăn & Thách thức',
          icon: 'alert-triangle',
          expanded: false,
          details: [
            'Chịu tác động nặng nề của biến đổi khí hậu, nước biển dâng, gây sạt lở bờ biển và bờ sông nghiêm trọng.',
            'Sụt lún đất, xâm nhập mặn lấn sâu, thiếu nước ngọt vào mùa khô và nguy cơ cháy rừng than bùn tại U Minh Hạ.',
          ],
        },
        {
          id: 'b6-3',
          title: 'Thích ứng & Trách nhiệm học sinh',
          icon: 'handshake',
          expanded: false,
          details: [
            'Phát triển kinh tế “thuận thiên”: nhân rộng mô hình lúa – tôm, tôm – rừng; trồng rừng phòng hộ chắn sóng và xây kè bảo vệ bờ biển.',
            'Hành động của học sinh lớp 8: Tiết kiệm nước ngọt mùa khô, không xả rác xuống sông rạch, tích cực tham gia trồng cây, bảo vệ rừng và động vật quý hiếm.',
          ],
        },
      ],
    },
  ],
};

export function collectQuizCards(root: MindmapNodeData): QuizCard[] {
  const cards: QuizCard[] = [];

  function walk(node: MindmapNodeData, branchTitle: string, themeKey: BranchThemeKey | 'root') {
    const activeBranch = node.themeKey ? node.title : branchTitle;
    const activeTheme = node.themeKey ?? themeKey;

    if (node.quiz) {
      cards.push({
        nodeId: node.id,
        branchTitle: node.id === 'root' ? 'Tổng quan Cà Mau' : activeBranch,
        themeKey: activeTheme,
        question: node.quiz,
        hints: node.details ?? [],
      });
    }

    node.children?.forEach((child) => walk(child, activeBranch, activeTheme));
  }

  walk(root, root.title, 'root');
  return cards;
}

export function countAllNodes(root: MindmapNodeData): number {
  let total = 1;
  root.children?.forEach((child) => {
    total += countAllNodes(child);
  });
  return total;
}
