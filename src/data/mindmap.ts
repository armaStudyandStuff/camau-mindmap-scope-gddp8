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
  apply: {
    cssColor: 'var(--branch-apply)',
    cssSoft: 'var(--branch-apply-soft)',
    cssInk: 'var(--branch-apply-ink)',
    label: 'Khoáng sản',
  },
  earth: {
    cssColor: 'var(--branch-earth)',
    cssSoft: 'var(--branch-earth-soft)',
    cssInk: 'var(--branch-earth-ink)',
    label: 'Địa hình',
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
    label: 'Biển Cà Mau',
  },
};

export const MINDMAP_DATA: MindmapNodeData = {
  id: 'root',
  title: 'Đặc điểm tự nhiên tỉnh Cà Mau',
  subtitle: 'GDĐP Lớp 8, cực Nam Tổ quốc',
  icon: 'compass',
  expanded: true,
  details: [
    'Cà Mau là tỉnh duy nhất ở Đồng bằng sông Cửu Long có 3 mặt giáp biển (Biển Đông và vịnh Thái Lan), đường bờ biển dài khoảng 310 km.',
    'Sơ đồ tổng hợp 6 mảng kiến thức trọng tâm: Tài nguyên khoáng sản, Địa hình, Khí hậu, Mạng lưới sông ngòi, Sinh vật và Biển Cà Mau.',
  ],
  stats: [
    { label: 'Mạng lưới sông ngòi', value: '~14.000 km' },
    { label: 'Đường bờ biển', value: '~310 km' },
    { label: 'Giáp biển', value: '3 mặt' },
  ],
  quiz: 'Vì sao vị trí 3 mặt giáp biển và địa hình đồng bằng thấp lại tạo nên những nét tự nhiên đặc trưng của tỉnh Cà Mau?',
  children: [
    // ==================== NHÁNH 1 (TRÁI) ====================
    {
      id: 'b1',
      side: 'left',
      title: '1. Tài nguyên khoáng sản',
      shortLabel: '1. Khoáng sản',
      icon: 'soil',
      themeKey: 'apply',
      expanded: true,
      details: [
        'Cà Mau có nguồn tài nguyên khoáng sản không quá phong phú, chủ yếu gồm dầu khí và than bùn.',
        'Ngoài ra, địa phương còn có một số loại vật liệu xây dựng thông thường.',
        'Nhìn chung, tài nguyên khoáng sản có ý nghĩa đối với phát triển kinh tế, nhưng cần được khai thác hợp lí, tiết kiệm và gắn với bảo vệ môi trường.',
      ],
      quiz: 'Hai loại khoáng sản chủ yếu của Cà Mau là gì và cần khai thác như thế nào để phát triển bền vững?',
      children: [
        {
          id: 'b1-1',
          title: 'Dầu khí',
          icon: 'wind',
          expanded: false,
          details: [
            'Có tiềm năng lớn ở vùng biển và thềm lục địa phía Tây Nam.',
            'Góp phần phát triển ngành công nghiệp khai thác dầu khí và kinh tế biển.',
          ],
        },
        {
          id: 'b1-2',
          title: 'Than bùn',
          icon: 'trees',
          expanded: false,
          details: [
            'Phân bố chủ yếu ở khu vực U Minh Hạ.',
            'Có giá trị trong sản xuất và cải tạo đất nếu được khai thác hợp lí.',
          ],
        },
        {
          id: 'b1-3',
          title: 'Vật liệu xây dựng & Định hướng khai thác',
          icon: 'alert-triangle',
          expanded: false,
          details: [
            'Địa phương còn có một số loại vật liệu xây dựng thông thường.',
            'Cần khai thác hợp lí, tiết kiệm và gắn với bảo vệ môi trường.',
          ],
        },
      ],
    },

    // ==================== NHÁNH 2 (TRÁI) ====================
    {
      id: 'b2',
      side: 'left',
      title: '2. Địa hình',
      shortLabel: '2. Địa hình',
      icon: 'terrain',
      themeKey: 'earth',
      expanded: true,
      details: [
        'Cà Mau có địa hình chủ yếu là đồng bằng thấp, tương đối bằng phẳng, được hình thành từ quá trình bồi tụ phù sa của sông ngòi và biển.',
        'Độ cao địa hình nhìn chung thấp so với mực nước biển, có nhiều khu vực trũng thấp.',
      ],
      quiz: 'Địa hình đồng bằng thấp và bằng phẳng mang lại những thuận lợi và khó khăn gì cho tỉnh Cà Mau?',
      children: [
        {
          id: 'b2-1',
          title: 'Đặc điểm chung',
          icon: 'map',
          expanded: false,
          details: [
            'Chủ yếu là đồng bằng thấp, tương đối bằng phẳng, hình thành từ quá trình bồi tụ phù sa của sông ngòi và biển.',
            'Độ cao địa hình nhìn chung thấp so với mực nước biển, có nhiều khu vực trũng thấp.',
          ],
        },
        {
          id: 'b2-2',
          title: 'Thuận lợi phát triển',
          icon: 'check-circle',
          expanded: false,
          details: [
            'Hệ thống sông ngòi, kênh rạch phân bố dày đặc, thuận lợi cho giao thông đường thủy, nuôi trồng và khai thác thủy sản.',
            'Ven biển có nhiều bãi bồi, rừng ngập mặn và vùng đất ngập nước — điều kiện thuận lợi để phát triển nuôi trồng thủy sản và bảo tồn hệ sinh thái.',
            'Đường bờ biển dài, tiếp giáp cả biển Đông và vịnh Thái Lan, tạo điều kiện phát triển kinh tế biển.',
          ],
        },
        {
          id: 'b2-3',
          title: 'Hạn chế & Thách thức',
          icon: 'alert-triangle',
          expanded: false,
          details: [
            'Do địa hình thấp và bằng phẳng, một số khu vực dễ bị ngập úng.',
            'Dễ xảy ra sạt lở bờ sông, bờ biển và chịu ảnh hưởng của triều cường.',
          ],
        },
      ],
    },

    // ==================== NHÁNH 3 (TRÁI) ====================
    {
      id: 'b3',
      side: 'left',
      title: '3. Khí hậu',
      shortLabel: '3. Khí hậu',
      icon: 'sun',
      themeKey: 'climate',
      expanded: true,
      details: [
        'Khí hậu Cà Mau phân hóa rõ rệt thành mùa mưa và mùa khô, lượng mưa dồi dào và độ ẩm cao.',
        'Thuận lợi cho phát triển nông nghiệp và thủy sản, nhưng cũng đặt ra yêu cầu chủ động phòng chống thiên tai và thích ứng với biến đổi khí hậu.',
      ],
      quiz: 'Mùa mưa và mùa khô ở Cà Mau diễn ra vào những tháng nào và gây ra những thách thức gì?',
      children: [
        {
          id: 'b3-1',
          title: 'Mùa mưa (Tháng 5 – Tháng 11)',
          icon: 'rain',
          expanded: false,
          details: [
            'Thường bắt đầu từ tháng 5 đến tháng 11, lượng mưa khá lớn, tập trung nhiều vào các tháng 8, 9 và 10.',
            'Thách thức: Vào mùa mưa, địa phương có thể chịu ảnh hưởng của mưa lớn, dông, lốc và ngập úng.',
          ],
        },
        {
          id: 'b3-2',
          title: 'Mùa khô (Tháng 12 – Tháng 4 năm sau)',
          icon: 'sun-dry',
          expanded: false,
          details: [
            'Thường kéo dài từ tháng 12 đến tháng 4 năm sau, thời tiết nắng nhiều, ít mưa, có những đợt khô hạn.',
            'Thách thức: Một số khu vực có nguy cơ thiếu nước ngọt, xâm nhập mặn và cháy rừng.',
          ],
        },
        {
          id: 'b3-3',
          title: 'Tác động & Yêu cầu thích ứng',
          icon: 'handshake',
          expanded: false,
          details: [
            'Lượng mưa dồi dào và độ ẩm cao tạo điều kiện thuận lợi cho cây trồng sinh trưởng, phát triển nông nghiệp, nuôi trồng thủy sản và duy trì hệ sinh thái rừng ngập mặn.',
            'Đặt ra yêu cầu chủ động phòng chống thiên tai và thích ứng với biến đổi khí hậu.',
          ],
        },
      ],
    },

    // ==================== NHÁNH 4 (PHẢI) ====================
    {
      id: 'b4',
      side: 'right',
      title: '4. Mạng lưới sông ngòi: "Chằng chịt & Độc đáo"',
      shortLabel: '4. Sông ngòi',
      icon: 'waves',
      themeKey: 'river',
      expanded: true,
      details: [
        'Mạng lưới sông ngòi, kênh rạch dài khoảng 14.000 km với mật độ dày đặc bậc nhất cả nước (1,5–2 km/km²).',
        'Chịu tác động kép của triều Biển Đông và vịnh Thái Lan tạo dòng chảy hai chiều độc đáo.',
      ],
      stats: [
        { label: 'Tổng chiều dài', value: '~14.000 km' },
        { label: 'Mật độ', value: '1,5–2 km/km²' },
      ],
      quiz: 'Vì sao mạng lưới sông ngòi Cà Mau có dòng chảy hai chiều và chịu tác động kép?',
      children: [
        {
          id: 'b4-1',
          title: 'Quy mô & Mật độ',
          icon: 'map',
          expanded: false,
          details: [
            'Tổng chiều dài khoảng 14.000 km.',
            'Mật độ dày đặc bậc nhất cả nước (1,5–2 km/km²).',
          ],
          stats: [
            { label: 'Chiều dài', value: '~14.000 km' },
            { label: 'Mật độ', value: '1,5–2 km/km²' },
          ],
        },
        {
          id: 'b4-2',
          title: 'Sông, kênh tiêu biểu',
          icon: 'boat',
          expanded: false,
          details: [
            'Sông tiêu biểu: Sông Ông Đốc, Gành Hào, Bảy Háp, Trèm Trẹm.',
            'Kênh tiêu biểu: Kênh Quản Lộ – Phụng Hiệp.',
          ],
        },
        {
          id: 'b4-3',
          title: 'Đặc điểm thủy văn',
          icon: 'tide',
          expanded: false,
          details: [
            'Chịu tác động kép của triều Biển Đông và vịnh Thái Lan (dòng chảy hai chiều).',
            'Thuận lợi: Vừa bồi đắp phù sa, thuận lợi giao thông thủy – nuôi trồng thủy sản.',
            'Thách thức: Chịu ảnh hưởng của xâm nhập mặn và sạt lở.',
          ],
        },
      ],
    },

    // ==================== NHÁNH 5 (PHẢI) ====================
    {
      id: 'b5',
      side: 'right',
      title: '5. Sinh vật: "Đa dạng sinh học bậc nhất"',
      shortLabel: '5. Sinh vật',
      icon: 'trees',
      themeKey: 'bio',
      expanded: true,
      details: [
        'Cà Mau sở hữu Khu dự trữ sinh quyển thế giới Mũi Cà Mau và 2 Vườn Quốc gia (Mũi Cà Mau và U Minh Hạ).',
        'Hội tụ hai hệ sinh thái rừng đặc trưng cùng hệ động vật, thủy hải sản phong phú.',
      ],
      stats: [
        { label: 'Vườn Quốc gia', value: '2 (Mũi Cà Mau, U Minh Hạ)' },
        { label: 'Hệ sinh thái rừng', value: '2 kiểu đặc trưng' },
      ],
      quiz: 'Kể tên các khu bảo tồn, hai hệ sinh thái rừng đặc trưng và những loài động vật quý hiếm ở Cà Mau.',
      children: [
        {
          id: 'b5-1',
          title: 'Vị thế bảo tồn',
          icon: 'shield',
          expanded: false,
          details: [
            'Sở hữu Khu dự trữ sinh quyển thế giới Mũi Cà Mau.',
            'Có 2 Vườn Quốc gia: Mũi Cà Mau và U Minh Hạ.',
          ],
        },
        {
          id: 'b5-2',
          title: 'Hệ thực vật (2 hệ sinh thái rừng)',
          icon: 'leaf',
          expanded: false,
          details: [
            'Phân hóa thành hai hệ sinh thái rừng đặc trưng gắn với vùng ngập mặn ven biển và vùng đất than bùn.',
          ],
          children: [
            {
              id: 'b5-2-1',
              title: 'Rừng ngập mặn: Đước, mắm, vẹt, bần…',
              details: [
                'Gồm các loài cây tiêu biểu: đước, mắm, vẹt, bần…',
                'Giữ vai trò chắn sóng, lấn biển.',
              ],
            },
            {
              id: 'b5-2-2',
              title: 'Rừng tràm trên đất than bùn: Tràm, bùi, nắp ấm, lau sậy…',
              details: [
                'Phát triển trên đất than bùn với các loài đặc trưng: tràm, bùi, nắp ấm, lau sậy…',
              ],
            },
          ],
        },
        {
          id: 'b5-3',
          title: 'Hệ động vật',
          icon: 'bird',
          expanded: false,
          details: [
            'Phong phú thủy hải sản và các sân chim tự nhiên.',
            'Nhiều loài quý hiếm trong Sách Đỏ: rái cá, voọc bạc, tê tê, trăn, rùa, cá sấu Xiêm.',
          ],
        },
      ],
    },

    // ==================== NHÁNH 6 (PHẢI) ====================
    {
      id: 'b6',
      side: 'right',
      title: '6. Biển Cà Mau: "3 mặt giáp biển – Tiềm năng lớn"',
      shortLabel: '6. Biển Cà Mau',
      icon: 'island',
      themeKey: 'sea',
      expanded: true,
      details: [
        'Tỉnh duy nhất ở ĐBSCL có 3 mặt giáp biển (Biển Đông và vịnh Thái Lan), bờ biển dài khoảng 310 km.',
        'Có 3 cụm đảo chính và ngư trường rộng lớn, giữ vai trò mũi nhọn về kinh tế biển.',
      ],
      stats: [
        { label: 'Đường bờ biển', value: '~310 km' },
        { label: 'Cụm đảo chính', value: '3 cụm đảo' },
      ],
      quiz: 'Vị trí 3 mặt giáp biển và 3 cụm đảo chính mang lại cho Cà Mau những thế mạnh gì?',
      children: [
        {
          id: 'b6-1',
          title: 'Vị trí & Bờ biển (~310 km)',
          icon: 'waves',
          expanded: false,
          details: [
            'Tỉnh duy nhất ở ĐBSCL có 3 mặt giáp biển (Biển Đông và vịnh Thái Lan).',
            'Bờ biển dài khoảng 310 km.',
          ],
        },
        {
          id: 'b6-2',
          title: 'Hệ thống đảo (3 cụm đảo chính)',
          icon: 'anchor',
          expanded: false,
          details: [
            'Có 3 cụm đảo chính: Hòn Khoai, Hòn Chuối, Hòn Đá Bạc.',
            'Hòn Khoai giữ vị trí chiến lược về hàng hải và quốc phòng.',
          ],
        },
        {
          id: 'b6-3',
          title: 'Thế mạnh kinh tế biển',
          icon: 'fish',
          expanded: false,
          details: [
            'Ngư trường rộng lớn, nguồn lợi hải sản dồi dào.',
            'Giữ vai trò mũi nhọn về kinh tế biển, cảng biển và du lịch sinh thái.',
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
